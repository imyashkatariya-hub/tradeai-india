import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { searchShipments } from '@/lib/db';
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

    if (!canAccessTool(tier, 'shipment-search', email)) {
      return NextResponse.json({
        error: 'Shipment Search requires a Pro plan. Upgrade to access 600M+ India customs records.',
        errorCode: 'TIER_RESTRICTED',
        requiredTier: 'PRO',
      }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);

    const params = {
      q: searchParams.get('q') || undefined,
      hs_code: searchParams.get('hs_code') || undefined,
      direction: (searchParams.get('direction') as 'import' | 'export' | 'all') || 'all',
      country: searchParams.get('country') || undefined,
      port: searchParams.get('port') || undefined,
      date_from: searchParams.get('date_from') || undefined,
      date_to: searchParams.get('date_to') || undefined,
      page: parseInt(searchParams.get('page') || '1', 10),
      limit: Math.min(parseInt(searchParams.get('limit') || '25', 10), 100),
      sort: (searchParams.get('sort') as 'date_desc' | 'date_asc' | 'value_desc') || 'date_desc',
    };

    if (!params.q && !params.hs_code && !params.country && !params.port) {
      return NextResponse.json({ error: 'Provide at least one search parameter: q, hs_code, country, or port' }, { status: 400 });
    }

    const result = searchShipments(params);

    return NextResponse.json({
      shipments: result.shipments,
      total: result.total,
      page: params.page,
      limit: params.limit,
      has_more: result.total > params.page * params.limit,
    });
  } catch (err) {
    console.error('[shipments/search]', err);
    return NextResponse.json({ error: 'Search failed. Please try again.' }, { status: 500 });
  }
}
