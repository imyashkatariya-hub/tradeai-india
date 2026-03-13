import { NextResponse } from 'next/server';
import { getUserByEmail, verifyPassword } from '@/lib/db';

export async function GET() {
  try {
    // Check master account exists and password works
    const master = getUserByEmail('admin@tradeai.in');
    const demo = getUserByEmail('demo@tradeai.in');

    const masterExists = !!master;
    const masterPasswordOk = master ? verifyPassword('admin@tradeai', master.password as string) : false;

    const demoExists = !!demo;
    const demoPasswordOk = demo ? verifyPassword('demo123', demo.password as string) : false;

    return NextResponse.json({
      status: 'ok',
      database: 'connected',
      accounts: {
        master: {
          exists: masterExists,
          passwordValid: masterPasswordOk,
          id: master ? master.id : null,
          tier: master ? master.subscription_tier : null,
        },
        demo: {
          exists: demoExists,
          passwordValid: demoPasswordOk,
          id: demo ? demo.id : null,
          tier: demo ? demo.subscription_tier : null,
        },
      },
      hint: 'If login fails, clear browser cookies for this site and try again. After each deployment, old sessions become invalid.',
    });
  } catch (error) {
    return NextResponse.json({
      status: 'error',
      database: 'failed',
      error: String(error),
    }, { status: 500 });
  }
}
