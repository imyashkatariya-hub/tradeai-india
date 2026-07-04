import { NextRequest, NextResponse } from 'next/server';
import { rateLimit, RATE_LIMITS } from '@/lib/rate-limit';

// POST /api/admin-reset — secret must be in request body, not URL
export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  const rl = rateLimit(`admin-reset:${ip}`, { windowMs: 3600000, max: 3 }); // 3 per hour
  if (!rl.success) {
    return NextResponse.json({ error: 'Too many attempts. Try again later.' }, { status: 429 });
  }

  const expectedSecret = process.env.ADMIN_SETUP_SECRET;
  if (!expectedSecret) {
    return NextResponse.json({ error: 'ADMIN_SETUP_SECRET env var not configured.' }, { status: 500 });
  }

  let body: { secret?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body. Send { "secret": "..." }' }, { status: 400 });
  }

  if (!body.secret || body.secret !== expectedSecret) {
    return NextResponse.json({ error: 'Invalid or missing secret.' }, { status: 401 });
  }

  try {
    const { forceCreateAdmin } = await import('@/lib/db');
    const result = forceCreateAdmin();

    if (!result.success) {
      return NextResponse.json({ error: result.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      message: result.message,
      note: 'Login at /login with your ADMIN_EMAIL and ADMIN_PASSWORD.',
    });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
