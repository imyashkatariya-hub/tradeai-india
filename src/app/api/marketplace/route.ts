import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { createListing, getListings, updateListing, deleteListing } from '@/lib/db';
import { rateLimit, rateLimitHeaders, RATE_LIMITS } from '@/lib/rate-limit';

const ListingSchema = z.object({
  type: z.enum(['SELL', 'BUY'], { message: 'Type must be SELL or BUY' }),
  product: z.string().min(1, 'Product name is required').max(200, 'Product name too long'),
  hsCode: z.string().max(20).optional(),
  quantity: z.string().min(1, 'Quantity is required'),
  price: z.string().min(1, 'Price is required').regex(/^\d+(\.\d+)?$/, 'Price must be a valid number'),
  currency: z.string().length(3, 'Currency must be a 3-letter code'),
  country: z.string().min(1, 'Country is required').max(100),
  description: z.string().min(1, 'Description is required').max(2000, 'Description too long'),
});

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get('type') || undefined;
    const country = searchParams.get('country') || undefined;
    const page = Math.max(parseInt(searchParams.get('page') || '1', 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(searchParams.get('limit') || '50', 10) || 50, 1), 100);
    const listings = getListings({ type, country, limit, offset: (page - 1) * limit });
    return NextResponse.json({ listings, page, limit });
  } catch {
    return NextResponse.json(
      { error: { code: 'internal_error', message: 'Failed to fetch listings' } },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json(
        { error: { code: 'unauthorized', message: 'Authentication required' } },
        { status: 401 }
      );
    }

    const userId = (session.user as Record<string, unknown>).id as string;

    // Rate limit marketplace creates
    const rl = rateLimit(`marketplace:${userId}`, RATE_LIMITS.marketplace);
    if (!rl.success) {
      return NextResponse.json(
        { error: { code: 'rate_limit_exceeded', message: 'Too many listings. Please wait before creating more.' } },
        { status: 429, headers: rateLimitHeaders(rl) }
      );
    }

    const body = await req.json();
    const parsed = ListingSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({
        error: {
          code: 'validation_error',
          message: 'Invalid listing data',
          details: parsed.error.issues.map(i => ({
            field: i.path.join('.'),
            message: i.message,
          })),
        },
      }, { status: 422 });
    }

    const id = createListing(userId, parsed.data);
    return NextResponse.json({ success: true, id }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: { code: 'internal_error', message: 'Failed to create listing' } },
      { status: 500 }
    );
  }
}

// PUT /api/marketplace — update a listing (ownership validated)
export async function PUT(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: { code: 'unauthorized', message: 'Authentication required' } }, { status: 401 });
    }

    const userId = (session.user as Record<string, unknown>).id as string;
    const body = await req.json();
    const { listingId, ...data } = body;

    if (!listingId) {
      return NextResponse.json({ error: { code: 'validation_error', message: 'Listing ID is required' } }, { status: 400 });
    }

    const success = updateListing(listingId, userId, data);
    if (!success) {
      return NextResponse.json({ error: { code: 'forbidden', message: 'You can only modify your own listings' } }, { status: 403 });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: { code: 'internal_error', message: 'Failed to update listing' } }, { status: 500 });
  }
}

// DELETE /api/marketplace — delete a listing (ownership validated)
export async function DELETE(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: { code: 'unauthorized', message: 'Authentication required' } }, { status: 401 });
    }

    const userId = (session.user as Record<string, unknown>).id as string;
    const { searchParams } = new URL(req.url);
    const listingId = searchParams.get('id');

    if (!listingId) {
      return NextResponse.json({ error: { code: 'validation_error', message: 'Listing ID is required' } }, { status: 400 });
    }

    const success = deleteListing(listingId, userId);
    if (!success) {
      return NextResponse.json({ error: { code: 'forbidden', message: 'You can only delete your own listings' } }, { status: 403 });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: { code: 'internal_error', message: 'Failed to delete listing' } }, { status: 500 });
  }
}
