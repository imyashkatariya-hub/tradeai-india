import { NextResponse } from 'next/server';

export async function GET() {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  const aiStatus = (!apiKey || apiKey === 'your-anthropic-api-key-here') ? 'demo_mode' : 'configured';

  // Debug: check admin account status
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;

  let adminUserExists = false;
  let passwordMatch = false;
  let dbError = '';

  try {
    const { getUserByEmail, verifyPassword } = await import('@/lib/db');
    const adminUser = adminEmail ? getUserByEmail(adminEmail) : null;
    adminUserExists = !!adminUser;
    passwordMatch = adminUser && adminPassword
      ? verifyPassword(adminPassword, adminUser.password as string)
      : false;
  } catch (e: unknown) {
    dbError = e instanceof Error ? e.message : String(e);
  }

  return NextResponse.json({
    status: 'healthy',
    ai: aiStatus,
    timestamp: new Date().toISOString(),
    uptime: Math.round(process.uptime()),
    environment: process.env.NODE_ENV || 'development',
    version: '0.1.0',
    debug: {
      adminEmailEnvSet: !!adminEmail,
      adminPasswordEnvSet: !!adminPassword,
      adminUserExists,
      adminPasswordMatches: passwordMatch,
      adminEmail: adminEmail || 'NOT SET',
      dbError: dbError || undefined,
    },
  });
}
