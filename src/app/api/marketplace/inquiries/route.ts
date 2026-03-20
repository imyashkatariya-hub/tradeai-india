import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getInquiries, createInquiry } from '@/lib/db';
import { rateLimit, rateLimitHeaders, RATE_LIMITS } from '@/lib/rate-limit';

const CreateInquirySchema = z.object({
  sellerId: z.string().min(1, 'Seller ID is required'),
  productId: z.string().optional(),
  subject: z.string().max(200).optional(),
  message: z.string().min(1, 'Message is required').max(5000),
  quantityNeeded: z.number().positive().optional(),
  targetPrice: z.number().min(0).optional(),
});

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json(
        { error: { code: 'unauthorized', message: 'Authentication required' } },
        { status: 401 }
      );
    }

    const user = session.user as Record<string, unknown>;
    const userId = user.id as string;
    const { searchParams } = new URL(req.url);

    const inquiries = getInquiries({
      buyerId: user.userType === 'global_buyer' ? userId : undefined,
      sellerId: user.userType === 'indian_exporter' ? userId : undefined,
      status: searchParams.get('status') || undefined,
    });

    return NextResponse.json({ inquiries });
  } catch {
    return NextResponse.json(
      { error: { code: 'internal_error', message: 'Failed to fetch inquiries' } },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json(
        { error: { code: 'unauthorized', message: 'Authentication required' } },
        { status: 401 }
      );
    }

    const user = session.user as Record<string, unknown>;
    const userId = user.id as string;
    const rl = rateLimit(`marketplace-inquiries:${userId}`, RATE_LIMITS.marketplace);
    if (!rl.success) {
      return NextResponse.json(
        { error: { code: 'rate_limit_exceeded', message: 'Too many requests. Please wait.' } },
        { status: 429, headers: rateLimitHeaders(rl) }
      );
    }

    const body = await req.json();
    const parsed = CreateInquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({
        error: {
          code: 'validation_error',
          message: 'Invalid inquiry data',
          details: parsed.error.issues.map(i => ({ field: i.path.join('.'), message: i.message })),
        },
      }, { status: 422 });
    }

    const id = createInquiry(userId, parsed.data.sellerId, {
      productId: parsed.data.productId,
      subject: parsed.data.subject,
      message: parsed.data.message,
      quantityNeeded: parsed.data.quantityNeeded,
      targetPrice: parsed.data.targetPrice,
    });

    return NextResponse.json({ success: true, id }, { status: 201, headers: rateLimitHeaders(rl) });
  } catch {
    return NextResponse.json(
      { error: { code: 'internal_error', message: 'Failed to create inquiry' } },
      { status: 500 }
    );
  }
}
