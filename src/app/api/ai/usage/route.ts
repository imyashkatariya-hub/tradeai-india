import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getUserQueryCount } from '@/lib/db';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = (session.user as Record<string, unknown>).id as string;
    const email = (session.user as Record<string, unknown>).email as string;
    const adminEmail = process.env.ADMIN_EMAIL;
    const isAdmin = userId === 'admin-master' || (adminEmail && email?.toLowerCase() === adminEmail.toLowerCase());

    if (isAdmin) {
      return NextResponse.json({
        queriesUsed: 0,
        queriesLimit: 999999,
        botUsed: 0,
        botLimit: 999999,
        isUnlimited: true,
        cycleResetDate: null,
      });
    }

    const usage = getUserQueryCount(userId);
    return NextResponse.json({
      queriesUsed: usage.used,
      queriesLimit: usage.limit,
      botUsed: usage.botUsed,
      botLimit: usage.botLimit,
      isUnlimited: usage.limit >= 999999,
      cycleResetDate: usage.cycleResetDate,
    });
  } catch (error) {
    console.error('[api/ai/usage] Error:', error);
    return NextResponse.json({ error: 'Failed to fetch usage' }, { status: 500 });
  }
}
