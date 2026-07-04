import { NextResponse } from 'next/server';

export async function GET() {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  const aiStatus = (!apiKey || apiKey === 'your-anthropic-api-key-here') ? 'demo_mode' : 'configured';

  // Never expose admin credentials or debug info in production
  return NextResponse.json({
    status: 'healthy',
    ai: aiStatus,
    timestamp: new Date().toISOString(),
    uptime: Math.round(process.uptime()),
    environment: process.env.NODE_ENV || 'development',
    version: '0.1.0',
  });
}
