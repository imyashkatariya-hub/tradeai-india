import { NextResponse } from 'next/server';
import { verifyWebhookSignature } from '@/lib/razorpay';
import { getPaymentByOrderId, markPaymentPaid } from '@/lib/db';

// Razorpay webhook — configured in Razorpay dashboard with RAZORPAY_WEBHOOK_SECRET.
// Handles payment.captured as a safety net in case the client-side verify flow fails.
export async function POST(req: Request) {
  try {
    const signature = req.headers.get('x-razorpay-signature') || '';
    const rawBody = await req.text();

    if (!verifyWebhookSignature(rawBody, signature)) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
    }

    const event = JSON.parse(rawBody) as {
      event: string;
      payload: { payment?: { entity?: { id: string; order_id: string } } };
    };

    if (event.event === 'payment.captured') {
      const pay = event.payload.payment?.entity;
      if (pay?.order_id && pay.id) {
        const existing = getPaymentByOrderId(pay.order_id);
        if (existing && existing.status === 'CREATED') {
          markPaymentPaid(pay.order_id, pay.id, 'webhook');
        }
      }
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error('[webhooks/razorpay]', err);
    return NextResponse.json({ error: 'Webhook error' }, { status: 500 });
  }
}
