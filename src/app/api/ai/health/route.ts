import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET() {
  // Admin-only: this endpoint makes a live (billed) call to the Anthropic API,
  // so it must not be reachable by anonymous callers who could run up costs.
  const session = await getServerSession(authOptions);
  const email = (session?.user as { email?: string } | undefined)?.email;
  const adminEmail = process.env.ADMIN_EMAIL;
  const isAdmin = !!adminEmail && email?.toLowerCase() === adminEmail.toLowerCase();
  if (!isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const anthropicKey = process.env.ANTHROPIC_API_KEY;
  const perplexityKey = process.env.PERPLEXITY_API_KEY;
  const geminiKey = process.env.GEMINI_API_KEY;

  // Never expose partial API keys — only report status
  const keys = {
    anthropic: !anthropicKey ? 'MISSING' : anthropicKey === 'your-anthropic-api-key-here' ? 'PLACEHOLDER' : 'CONFIGURED',
    perplexity: !perplexityKey ? 'MISSING' : 'CONFIGURED',
    gemini: !geminiKey ? 'MISSING' : 'CONFIGURED',
  };

  // Quick Anthropic API test
  let anthropicStatus = 'untested';
  if (anthropicKey && anthropicKey !== 'your-anthropic-api-key-here') {
    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'x-api-key': anthropicKey,
          'anthropic-version': '2023-06-01',
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          model: 'claude-haiku-4-5-20251001',
          max_tokens: 10,
          messages: [{ role: 'user', content: 'Say OK' }],
        }),
        signal: AbortSignal.timeout(10000),
      });

      if (res.ok) {
        anthropicStatus = 'WORKING';
      } else {
        const err = await res.json().catch(() => ({}));
        const errObj = (err as Record<string, Record<string, string>>)?.error;
        anthropicStatus = `FAILED: ${res.status} - ${errObj?.message || res.statusText}`;
      }
    } catch (e) {
      anthropicStatus = `ERROR: ${e instanceof Error ? e.message : String(e)}`;
    }
  }

  return NextResponse.json({ keys, anthropicStatus });
}
