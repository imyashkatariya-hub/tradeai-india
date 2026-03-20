import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getReviewsForUser, createTradeReview } from '@/lib/db';
import { rateLimit, rateLimitHeaders, RATE_LIMITS } from '@/lib/rate-limit';

const CreateReviewSchema = z.object({
  revieweeId: z.string().min(1, 'Reviewee ID is required'),
  rating: z.number().int().min(1).max(5),
  comment: z.string().max(2000).optional(),
  tradeValue: z.number().min(0).optional(),
  currency: z.string().length(3).optional(),
  inquiryId: z.string().optional(),
});

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');
    if (!userId) {
      return NextResponse.json(
        { error: { code: 'validation_error', message: 'userId query parameter is required' } },
        { status: 400 }
      );
    }

    const ip = req.headers.get('x-forwarded-for') || 'anonymous';
    const rl = rateLimit(`marketplace-reviews:${ip}`, RATE_LIMITS.general);
    if (!rl.success) {
      return NextResponse.json(
        { error: { code: 'rate_limit_exceeded', message: 'Too many requests' } },
        { status: 429, headers: rateLimitHeaders(rl) }
      );
    }

    const reviews = getReviewsForUser(userId);
    return NextResponse.json({ reviews }, { headers: rateLimitHeaders(rl) });
  } catch {
    return NextResponse.json(
      { error: { code: 'internal_error', message: 'Failed to fetch reviews' } },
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
    const rl = rateLimit(`marketplace-reviews:${userId}`, RATE_LIMITS.marketplace);
    if (!rl.success) {
      return NextResponse.json(
        { error: { code: 'rate_limit_exceeded', message: 'Too many requests. Please wait.' } },
        { status: 429, headers: rateLimitHeaders(rl) }
      );
    }

    const body = await req.json();
    const parsed = CreateReviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({
        error: {
          code: 'validation_error',
          message: 'Invalid review data',
          details: parsed.error.issues.map(i => ({ field: i.path.join('.'), message: i.message })),
        },
      }, { status: 422 });
    }

    if (parsed.data.revieweeId === userId) {
      return NextResponse.json(
        { error: { code: 'forbidden', message: 'You cannot review yourself' } },
        { status: 403 }
      );
    }

    const id = createTradeReview(userId, parsed.data.revieweeId, {
      rating: parsed.data.rating,
      comment: parsed.data.comment,
      tradeValue: parsed.data.tradeValue,
      currency: parsed.data.currency,
      inquiryId: parsed.data.inquiryId,
    });

    return NextResponse.json({ success: true, id }, { status: 201, headers: rateLimitHeaders(rl) });
  } catch {
    return NextResponse.json(
      { error: { code: 'internal_error', message: 'Failed to create review' } },
      { status: 500 }
    );
  }
}
