import { NextResponse } from 'next/server';
import { getUserByEmail, verifyPassword } from '@/lib/db';

export async function GET() {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  const aiStatus = (!apiKey || apiKey === 'your-anthropic-api-key-here') ? 'demo_mode' : 'configured';

  // Debug: check admin account status
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  const adminUser = adminEmail ? getUserByEmail(adminEmail) : null;
  const passwordMatch = adminUser && adminPassword
    ? verifyPassword(adminPassword, adminUser.password as string)
    : false;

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
      adminUserExists: !!adminUser,
      adminPasswordMatches: passwordMatch,
      adminEmail: adminEmail || 'NOT SET',
    },
  });
}
