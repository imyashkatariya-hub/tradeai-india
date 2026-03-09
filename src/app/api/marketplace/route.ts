import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { createListing, getListings } from '@/lib/db';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get('type') || undefined;
    const country = searchParams.get('country') || undefined;
    const listings = getListings({ type, country });
    return NextResponse.json({ listings });
  } catch {
    return NextResponse.json({ error: 'Failed to fetch listings' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = (session.user as Record<string, unknown>).id as string;
    const data = await req.json();
    const id = createListing(userId, data);
    return NextResponse.json({ success: true, id });
  } catch {
    return NextResponse.json({ error: 'Failed to create listing' }, { status: 500 });
  }
}
