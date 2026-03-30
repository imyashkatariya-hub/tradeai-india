import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import {
  getCompanyBySlug,
  getCompanyShipments,
  getMonthlyShipmentVolume,
  getCompanyTopHsCodes,
  getCompanyTopPartners,
  type BolCompany,
} from '@/lib/db';
import { canAccessTool, type SubscriptionTier } from '@/lib/access-control';

// Simple in-memory cache for company profiles (24h TTL)
const profileCache = new Map<string, { data: unknown; ts: number }>();
const CACHE_TTL = 24 * 60 * 60 * 1000;

export async function GET(
  req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = session.user as Record<string, unknown>;
    const tier = (user.subscriptionTier as SubscriptionTier) || 'FREE';
    const email = user.email as string;

    if (!canAccessTool(tier, 'shipment-search', email)) {
      return NextResponse.json({
        error: 'Company profiles require a Pro plan.',
        errorCode: 'TIER_RESTRICTED',
      }, { status: 403 });
    }

    const { slug } = await params;

    // Check cache
    const cached = profileCache.get(slug);
    if (cached && Date.now() - cached.ts < CACHE_TTL) {
      return NextResponse.json(cached.data);
    }

    const company = getCompanyBySlug(slug);
    if (!company) {
      return NextResponse.json({
        error: `No shipment records found for this company. The company may trade under a different name or may not have filed customs records in our database.`,
        not_found: true,
      }, { status: 404 });
    }

    const [recentShipments, monthlyVolume, topHsCodes, topPartners] = await Promise.all([
      Promise.resolve(getCompanyShipments(company.id, 20)),
      Promise.resolve(getMonthlyShipmentVolume(company.id)),
      Promise.resolve(getCompanyTopHsCodes(company.id)),
      Promise.resolve(getCompanyTopPartners(company.id)),
    ]);

    // Compute unique countries
    const countriesSet = new Set<string>();
    recentShipments.forEach(s => {
      if (s.origin_country) countriesSet.add(s.origin_country);
      if (s.destination_country) countriesSet.add(s.destination_country);
    });

    const response = {
      company: {
        ...company,
        slug,
        total_trade_value_usd: company.total_import_value_usd + company.total_export_value_usd,
      },
      recent_shipments: recentShipments,
      shipment_volume_chart: monthlyVolume,
      top_hs_codes: topHsCodes,
      top_trade_partners: topPartners,
      unique_countries: countriesSet.size,
    };

    profileCache.set(slug, { data: response, ts: Date.now() });

    return NextResponse.json(response);
  } catch (err) {
    console.error('[company/slug]', err);
    return NextResponse.json({ error: 'Failed to load company profile.' }, { status: 500 });
  }
}
