import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { processQuery } from '@/lib/ai-router';
import { checkAndIncrementQuery, logAiQuery } from '@/lib/db';
import { rateLimit } from '@/lib/rate-limit';

export async function POST(req: Request) {
  try {
    // Auth check
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Please sign in to use this feature.' }, { status: 401 });
    }

    const userId = (session.user as Record<string, unknown>).id as string;
    const email = (session.user as Record<string, unknown>).email as string;
    const adminEmail = process.env.ADMIN_EMAIL;
    const isAdmin = userId === 'admin-master' || (adminEmail && email?.toLowerCase() === adminEmail.toLowerCase());

    // Rate limiting: 30 req/min
    const rateLimitResult = rateLimit(`ai:${userId}`, { max: 30, windowMs: 60_000 });
    if (!rateLimitResult.success) {
      return NextResponse.json(
        { error: 'Too many requests. Please wait a moment.', errorCode: 'RATE_LIMIT' },
        {
          status: 429,
          headers: {
            'X-RateLimit-Limit': String(rateLimitResult.limit),
            'X-RateLimit-Remaining': String(rateLimitResult.remaining),
            'X-RateLimit-Reset': String(rateLimitResult.resetAt),
          },
        }
      );
    }

    // Query limit check (admin bypasses)
    let usage = { queriesUsed: 0, queriesLimit: 999999 };
    if (!isAdmin) {
      const check = checkAndIncrementQuery(userId, 'tool');
      if (!check.allowed) {
        return NextResponse.json(
          {
            error: 'Query limit reached. Upgrade your plan for unlimited queries.',
            errorCode: 'LIMIT_REACHED',
            usage: { queriesUsed: check.used, queriesLimit: check.limit },
          },
          { status: 429 }
        );
      }
      usage = { queriesUsed: check.used, queriesLimit: check.limit };
    }

    const body = await req.json();
    const { query, ragContext } = body;

    if (!query || typeof query !== 'string' || query.trim().length === 0) {
      return NextResponse.json({ error: 'Query is required.' }, { status: 400 });
    }

    // Process with timeout
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30_000);

    try {
      const result = await processQuery(query.trim(), userId, ragContext);
      clearTimeout(timeout);

      // Log to DB (best-effort)
      try {
        logAiQuery(
          userId,
          query,
          result.category,
          result.model,
          result.confidence,
          result.verified,
          result.responseTimeMs
        );
      } catch { /* logging failure shouldn't break response */ }

      return NextResponse.json({
        answer: result.answer,
        sources: result.sources,
        model: result.model,
        category: result.category,
        confidence: result.confidence,
        verified: result.verified,
        issues: result.issues,
        responseTimeMs: result.responseTimeMs,
        usage,
      });
    } catch (error) {
      clearTimeout(timeout);
      throw error;
    }
  } catch (error) {
    const errMsg = error instanceof Error ? error.message : String(error);
    console.error('[api/ai/query] Error:', errMsg, error);
    const isTimeout = error instanceof Error && error.name === 'AbortError';
    const isCredits = errMsg.includes('credit balance');
    const isInvalidKey = errMsg.includes('invalid') && errMsg.includes('api key');

    let message = 'AI analysis failed. Please try again.';
    if (isTimeout) message = 'Request timed out. Please try a simpler query.';
    else if (isCredits) message = 'AI credits exhausted. Please contact admin.';
    else if (isInvalidKey) message = 'AI service misconfigured. API key is invalid.';

    // Include error detail in dev/debug
    return NextResponse.json({
      error: message,
      debug: process.env.NODE_ENV !== 'production' ? errMsg : undefined
    }, { status: 500 });
  }
}
