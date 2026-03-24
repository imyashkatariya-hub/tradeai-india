import { NextResponse } from 'next/server';

export async function GET() {
  const anthropicKey = process.env.ANTHROPIC_API_KEY;
  const perplexityKey = process.env.PERPLEXITY_API_KEY;
  const geminiKey = process.env.GEMINI_API_KEY;

  const keys = {
    anthropic: !anthropicKey ? 'MISSING' : anthropicKey === 'your-anthropic-api-key-here' ? 'PLACEHOLDER' : `SET (${anthropicKey.slice(0, 10)}...)`,
    perplexity: !perplexityKey ? 'MISSING' : `SET (${perplexityKey.slice(0, 8)}...)`,
    gemini: !geminiKey ? 'MISSING' : `SET (${geminiKey.slice(0, 8)}...)`,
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
