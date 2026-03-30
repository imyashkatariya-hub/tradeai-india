import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { searchCompanies } from '@/lib/db';
import { canAccessTool, type SubscriptionTier } from '@/lib/access-control';

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = session.user as Record<string, unknown>;
    const tier = (user.subscriptionTier as SubscriptionTier) || 'FREE';
    const email = user.email as string;

    // Company search autocomplete requires at minimum Starter
    if (!canAccessTool(tier, 'buyer-finder', email)) {
      return NextResponse.json({ companies: [] });
    }

    const { searchParams } = new URL(req.url);
    const q = searchParams.get('q') || '';

    if (q.length < 2) {
      return NextResponse.json({ companies: [] });
    }

    const companies = searchCompanies(q, 10);

    return NextResponse.json({
      companies: companies.map(c => ({
        id: c.id,
        canonical_name: c.canonical_name,
        company_type: c.company_type,
        total_shipments: c.total_shipments,
        city: c.city,
        country: c.country,
        slug: c.canonical_name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''),
      })),
    });
  } catch (err) {
    console.error('[company/search]', err);
    return NextResponse.json({ companies: [] });
  }
}
