import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getCompaniesByHSCode } from '@/lib/db';
import { canAccessTool, type SubscriptionTier } from '@/lib/access-control';

export async function GET(
  req: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = session.user as Record<string, unknown>;
    const tier = (user.subscriptionTier as SubscriptionTier) || 'FREE';
    const email = user.email as string;

    const { code } = await params;

    if (!canAccessTool(tier, 'shipment-search', email)) {
      // Return teaser data for non-Pro (blurred in UI)
      return NextResponse.json({
        locked: true,
        message: 'Upgrade to Pro to see companies trading this HS code.',
        importers: [],
        exporters: [],
      });
    }

    const result = getCompaniesByHSCode(code);

    return NextResponse.json({
      locked: false,
      hs_code: code,
      importers: result.importers.map(c => ({
        id: c.id,
        canonical_name: c.canonical_name,
        company_type: c.company_type,
        total_shipments: c.total_shipments,
        city: c.city,
        slug: c.canonical_name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''),
      })),
      exporters: result.exporters.map(c => ({
        id: c.id,
        canonical_name: c.canonical_name,
        company_type: c.company_type,
        total_shipments: c.total_shipments,
        city: c.city,
        slug: c.canonical_name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''),
      })),
    });
  } catch (err) {
    console.error('[hs-code/companies]', err);
    return NextResponse.json({ importers: [], exporters: [], locked: false }, { status: 500 });
  }
}
