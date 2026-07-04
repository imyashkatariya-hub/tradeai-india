import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getRazorpayClient, getPublicKeyId, getPlanAmount, PLAN_PRICING, type PaidPlan, type BillingCycle } from '@/lib/razorpay';
import { createPaymentRecord } from '@/lib/db';

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = session.user as Record<string, unknown>;
    const userId = user.id as string;

    const body = (await req.json()) as { plan?: string; billingCycle?: string };
    const plan = body.plan as PaidPlan;
    const billingCycle = (body.billingCycle || 'monthly') as BillingCycle;

    if (!plan || !PLAN_PRICING[plan]) {
      return NextResponse.json({ error: 'Invalid plan. Must be STARTER or PRO.' }, { status: 400 });
    }
    if (billingCycle !== 'monthly' && billingCycle !== 'yearly') {
      return NextResponse.json({ error: 'Invalid billingCycle.' }, { status: 400 });
    }

    const amountPaise = getPlanAmount(plan, billingCycle);

    const rzp = getRazorpayClient();
    const order = await rzp.orders.create({
      amount: amountPaise,
      currency: 'INR',
      receipt: `rcpt_${Date.now()}_${userId.slice(0, 8)}`,
      notes: { user_id: userId, plan, billing_cycle: billingCycle },
    });

    createPaymentRecord({
      userId,
      razorpayOrderId: order.id,
      plan,
      amountPaise,
      billingCycle,
    });

    return NextResponse.json({
      orderId: order.id,
      amount: amountPaise,
      currency: 'INR',
      keyId: getPublicKeyId(),
      plan,
      billingCycle,
      name: user.name,
      email: user.email,
    });
  } catch (err) {
    console.error('[payments/create-order]', err);
    const message = err instanceof Error ? err.message : 'Failed to create order';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
