import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { createShipmentAlert, getUserShipmentAlerts } from '@/lib/db';
import { canAccessTool, type SubscriptionTier } from '@/lib/access-control';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = session.user as Record<string, unknown>;
    const tier = (user.subscriptionTier as SubscriptionTier) || 'FREE';
    const email = user.email as string;
    const userId = user.id as string;

    if (!canAccessTool(tier, 'shipment-search', email)) {
      return NextResponse.json({ error: 'Alerts require a Pro plan.' }, { status: 403 });
    }

    const alerts = getUserShipmentAlerts(userId);
    return NextResponse.json({ alerts });
  } catch (err) {
    console.error('[alerts GET]', err);
    return NextResponse.json({ error: 'Failed to load alerts.' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = session.user as Record<string, unknown>;
    const tier = (user.subscriptionTier as SubscriptionTier) || 'FREE';
    const email = user.email as string;
    const userId = user.id as string;

    if (!canAccessTool(tier, 'shipment-search', email)) {
      return NextResponse.json({ error: 'Alerts require a Pro plan.' }, { status: 403 });
    }

    const body = await req.json() as {
      alert_type: 'company' | 'hs_code' | 'trade_route';
      alert_value: string;
      alert_label?: string;
      email_notify?: boolean;
    };

    if (!body.alert_type || !body.alert_value) {
      return NextResponse.json({ error: 'alert_type and alert_value are required.' }, { status: 400 });
    }

    if (!['company', 'hs_code', 'trade_route'].includes(body.alert_type)) {
      return NextResponse.json({ error: 'alert_type must be company, hs_code, or trade_route.' }, { status: 400 });
    }

    const alert = createShipmentAlert(userId, body);
    return NextResponse.json({ alert }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message.includes('Alert limit')) {
      return NextResponse.json({ error: err.message }, { status: 429 });
    }
    console.error('[alerts POST]', err);
    return NextResponse.json({ error: 'Failed to create alert.' }, { status: 500 });
  }
}
