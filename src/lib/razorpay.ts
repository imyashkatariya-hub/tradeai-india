import Razorpay from 'razorpay';
import crypto from 'crypto';

// Razorpay plan catalogue (amounts in paise — ₹1 = 100 paise)
export const PLAN_PRICING = {
  STARTER: { monthly: 99900, yearly: 999900, label: 'Starter' },   // ₹999/mo, ₹9,999/yr
  PRO: { monthly: 299900, yearly: 2999900, label: 'Pro' },         // ₹2,999/mo, ₹29,999/yr
} as const;

export type PaidPlan = keyof typeof PLAN_PRICING;
export type BillingCycle = 'monthly' | 'yearly';

export function getPlanAmount(plan: PaidPlan, cycle: BillingCycle): number {
  return PLAN_PRICING[plan][cycle];
}

let rzpClient: Razorpay | null = null;

export function getRazorpayClient(): Razorpay {
  if (!rzpClient) {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !keySecret) {
      throw new Error('Razorpay not configured — set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET');
    }
    rzpClient = new Razorpay({ key_id: keyId, key_secret: keySecret });
  }
  return rzpClient;
}

export function getPublicKeyId(): string | undefined {
  return process.env.RAZORPAY_KEY_ID;
}

// Verify the signature returned by Razorpay Checkout after a payment.
// Signature = HMAC_SHA256(order_id + "|" + payment_id, key_secret)
export function verifyPaymentSignature(params: {
  orderId: string;
  paymentId: string;
  signature: string;
}): boolean {
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) return false;
  const expected = crypto
    .createHmac('sha256', secret)
    .update(`${params.orderId}|${params.paymentId}`)
    .digest('hex');
  // Timing-safe compare
  const a = Buffer.from(expected, 'hex');
  const b = Buffer.from(params.signature, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

// Verify webhook signature (uses a separate webhook secret from Razorpay dashboard)
export function verifyWebhookSignature(rawBody: string, signature: string): boolean {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) return false;
  const expected = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
  const a = Buffer.from(expected, 'hex');
  const b = Buffer.from(signature, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}
