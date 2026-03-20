import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getBuyingRequirements, createBuyingRequirement } from '@/lib/db';
import { rateLimit, rateLimitHeaders, RATE_LIMITS } from '@/lib/rate-limit';

const CreateRequirementSchema = z.object({
  productName: z.string().min(1, 'Product name is required').max(200),
  category: z.string().max(100).optional(),
  quantity: z.number().positive().optional(),
  unit: z.string().max(20).optional(),
  targetPrice: z.number().min(0).optional(),
  currency: z.string().length(3).optional(),
  deliveryPort: z.string().max(200).optional(),
  deadline: z.string().max(50).optional(),
  description: z.string().max(5000).optional(),
  specifications: z.string().max(5000).optional(),
});

export async function GET(req: NextRequest) {
  try {
    const ip = req.headers.get('x-forwarded-for') || 'anonymous';
    const rl = rateLimit(`marketplace-requirements:${ip}`, RATE_LIMITS.general);
    if (!rl.success) {
      return NextResponse.json(
        { error: { code: 'rate_limit_exceeded', message: 'Too many requests' } },
        { status: 429, headers: rateLimitHeaders(rl) }
      );
    }

    const { searchParams } = new URL(req.url);
    const requirements = getBuyingRequirements({
      buyerId: searchParams.get('buyerId') || undefined,
      category: searchParams.get('category') || undefined,
      status: searchParams.get('status') || undefined,
      search: searchParams.get('search') || undefined,
      limit: searchParams.get('limit') ? Number(searchParams.get('limit')) : 20,
      offset: searchParams.get('offset') ? Number(searchParams.get('offset')) : 0,
    });

    return NextResponse.json({ requirements }, { headers: rateLimitHeaders(rl) });
  } catch {
    return NextResponse.json(
      { error: { code: 'internal_error', message: 'Failed to fetch requirements' } },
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
    if (user.userType !== 'global_buyer') {
      return NextResponse.json(
        { error: { code: 'forbidden', message: 'Only buyers can post buying requirements' } },
        { status: 403 }
      );
    }

    const userId = user.id as string;
    const rl = rateLimit(`marketplace-requirements:${userId}`, RATE_LIMITS.marketplace);
    if (!rl.success) {
      return NextResponse.json(
        { error: { code: 'rate_limit_exceeded', message: 'Too many requests. Please wait.' } },
        { status: 429, headers: rateLimitHeaders(rl) }
      );
    }

    const body = await req.json();
    const parsed = CreateRequirementSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({
        error: {
          code: 'validation_error',
          message: 'Invalid requirement data',
          details: parsed.error.issues.map(i => ({ field: i.path.join('.'), message: i.message })),
        },
      }, { status: 422 });
    }

    const id = createBuyingRequirement(userId, parsed.data);
    return NextResponse.json({ success: true, id }, { status: 201, headers: rateLimitHeaders(rl) });
  } catch {
    return NextResponse.json(
      { error: { code: 'internal_error', message: 'Failed to create requirement' } },
      { status: 500 }
    );
  }
}
