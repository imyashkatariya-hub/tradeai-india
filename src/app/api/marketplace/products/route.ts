import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getProductListings, createProductListing } from '@/lib/db';
import { rateLimit, rateLimitHeaders, RATE_LIMITS } from '@/lib/rate-limit';

const CreateProductSchema = z.object({
  productName: z.string().min(1, 'Product name is required').max(200),
  hsCode: z.string().max(20).optional(),
  category: z.string().max(100).optional(),
  minOrderQty: z.number().int().positive().optional(),
  unit: z.string().max(20).optional(),
  priceMin: z.number().min(0).optional(),
  priceMax: z.number().min(0).optional(),
  currency: z.string().length(3).optional(),
  specifications: z.record(z.string(), z.string()).optional(),
  images: z.array(z.string().url()).optional(),
  description: z.string().max(5000).optional(),
  originState: z.string().max(100).optional(),
  certifications: z.array(z.string()).optional(),
});

export async function GET(req: NextRequest) {
  try {
    const ip = req.headers.get('x-forwarded-for') || 'anonymous';
    const rl = rateLimit(`marketplace-products:${ip}`, RATE_LIMITS.general);
    if (!rl.success) {
      return NextResponse.json(
        { error: { code: 'rate_limit_exceeded', message: 'Too many requests' } },
        { status: 429, headers: rateLimitHeaders(rl) }
      );
    }

    const { searchParams } = new URL(req.url);
    const products = getProductListings({
      category: searchParams.get('category') || undefined,
      hsCode: searchParams.get('hsCode') || undefined,
      sellerId: searchParams.get('sellerId') || undefined,
      search: searchParams.get('search') || undefined,
      minPrice: searchParams.get('minPrice') ? Number(searchParams.get('minPrice')) : undefined,
      maxPrice: searchParams.get('maxPrice') ? Number(searchParams.get('maxPrice')) : undefined,
      minMOQ: searchParams.get('minMOQ') ? Number(searchParams.get('minMOQ')) : undefined,
      maxMOQ: searchParams.get('maxMOQ') ? Number(searchParams.get('maxMOQ')) : undefined,
      limit: searchParams.get('limit') ? Number(searchParams.get('limit')) : 20,
      offset: searchParams.get('offset') ? Number(searchParams.get('offset')) : 0,
    });

    return NextResponse.json({ products }, { headers: rateLimitHeaders(rl) });
  } catch {
    return NextResponse.json(
      { error: { code: 'internal_error', message: 'Failed to fetch products' } },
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
    if (user.userType !== 'indian_exporter') {
      return NextResponse.json(
        { error: { code: 'forbidden', message: 'Only exporters can create product listings' } },
        { status: 403 }
      );
    }

    const userId = user.id as string;
    const rl = rateLimit(`marketplace-products:${userId}`, RATE_LIMITS.marketplace);
    if (!rl.success) {
      return NextResponse.json(
        { error: { code: 'rate_limit_exceeded', message: 'Too many requests. Please wait.' } },
        { status: 429, headers: rateLimitHeaders(rl) }
      );
    }

    const body = await req.json();
    const parsed = CreateProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({
        error: {
          code: 'validation_error',
          message: 'Invalid product data',
          details: parsed.error.issues.map(i => ({ field: i.path.join('.'), message: i.message })),
        },
      }, { status: 422 });
    }

    const id = createProductListing(userId, parsed.data as Parameters<typeof createProductListing>[1]);
    return NextResponse.json({ success: true, id }, { status: 201, headers: rateLimitHeaders(rl) });
  } catch {
    return NextResponse.json(
      { error: { code: 'internal_error', message: 'Failed to create product' } },
      { status: 500 }
    );
  }
}
