import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getUserQueryCount } from '@/lib/db';
import { isAdmin } from '@/lib/access-control';
import type { SubscriptionTier } from '@/lib/access-control';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = session.user as Record<string, unknown>;
    const userId = user.id as string;
    const email = user.email as string;
    const tier = (user.subscriptionTier as SubscriptionTier) || 'FREE';

    if (isAdmin(email)) {
      return NextResponse.json({
        tier: 'ENTERPRISE',
        isUnlimited: true,
        toolQueries: { used: 0, limit: 999999, remaining: 999999 },
        botQueries: { used: 0, limit: 999999, remaining: 999999 },
        cycleResetDate: null,
        daysUntilReset: null,
      });
    }

    const { used, limit, botUsed, botLimit, cycleResetDate } = getUserQueryCount(userId);
    const isUnlimited = limit >= 999999;
    const now = new Date();
    const resetDate = new Date(cycleResetDate);
    const daysUntilReset = Math.max(0, Math.ceil((resetDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));

    return NextResponse.json({
      tier,
      isUnlimited,
      toolQueries: {
        used,
        limit: isUnlimited ? null : limit,
        remaining: isUnlimited ? null : Math.max(0, limit - used),
      },
      botQueries: {
        used: botUsed,
        limit: isUnlimited ? null : botLimit,
        remaining: isUnlimited ? null : Math.max(0, botLimit - botUsed),
      },
      cycleResetDate: isUnlimited ? null : cycleResetDate,
      daysUntilReset: isUnlimited ? null : daysUntilReset,
    });
  } catch (error) {
    console.error('Query status error:', error);
    return NextResponse.json({ error: 'Failed to fetch query status' }, { status: 500 });
  }
}
