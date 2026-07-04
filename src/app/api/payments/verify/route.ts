import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { verifyPaymentSignature } from '@/lib/razorpay';
import { getPaymentByOrderId, markPaymentPaid } from '@/lib/db';

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = session.user as Record<string, unknown>;
    const userId = user.id as string;

    const body = (await req.json()) as {
      razorpay_order_id?: string;
      razorpay_payment_id?: string;
      razorpay_signature?: string;
    };

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body;
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json({ error: 'Missing payment fields.' }, { status: 400 });
    }

    const payment = getPaymentByOrderId(razorpay_order_id);
    if (!payment) {
      return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
    }
    if (payment.user_id !== userId) {
      return NextResponse.json({ error: 'Order does not belong to current user.' }, { status: 403 });
    }

    const valid = verifyPaymentSignature({
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      signature: razorpay_signature,
    });

    if (!valid) {
      return NextResponse.json({ error: 'Invalid payment signature.' }, { status: 400 });
    }

    const ok = markPaymentPaid(razorpay_order_id, razorpay_payment_id, razorpay_signature);
    if (!ok) {
      return NextResponse.json({ error: 'Payment already processed or state invalid.' }, { status: 409 });
    }

    return NextResponse.json({ success: true, plan: payment.plan });
  } catch (err) {
    console.error('[payments/verify]', err);
    return NextResponse.json({ error: 'Verification failed.' }, { status: 500 });
  }
}
