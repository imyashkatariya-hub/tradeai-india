import { NextRequest, NextResponse } from 'next/server';
import { forceCreateAdmin } from '@/lib/db';

// POST /api/admin-reset?secret=YOUR_SECRET
// Force-creates/resets the admin account from ADMIN_EMAIL + ADMIN_PASSWORD env vars.
// Protected by ADMIN_SETUP_SECRET env var — set this on Render.
export async function POST(req: NextRequest) {
  const secret = req.nextUrl.searchParams.get('secret');
  const expectedSecret = process.env.ADMIN_SETUP_SECRET;

  if (!expectedSecret) {
    return NextResponse.json({ error: 'ADMIN_SETUP_SECRET env var not configured on server.' }, { status: 500 });
  }

  if (!secret || secret !== expectedSecret) {
    return NextResponse.json({ error: 'Invalid or missing secret.' }, { status: 401 });
  }

  const result = forceCreateAdmin();

  if (!result.success) {
    return NextResponse.json({ error: result.message }, { status: 500 });
  }

  return NextResponse.json({
    success: true,
    message: result.message,
    email: result.email,
    note: 'Login at /login with your ADMIN_EMAIL and ADMIN_PASSWORD.',
  });
}

// GET for easy browser testing
export async function GET(req: NextRequest) {
  return POST(req);
}
