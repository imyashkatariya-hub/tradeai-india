import { NextResponse } from 'next/server';

interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    details?: { field: string; message: string }[];
  };
}

export function apiError(
  code: string,
  message: string,
  status: number,
  details?: { field: string; message: string }[]
): NextResponse<ApiErrorBody> {
  return NextResponse.json({ error: { code, message, details } }, { status });
}

export function apiSuccess<T>(data: T, status = 200): NextResponse {
  return NextResponse.json({ data }, { status });
}

export function unauthorized(message = 'Authentication required'): NextResponse<ApiErrorBody> {
  return apiError('unauthorized', message, 401);
}

export function forbidden(message = 'Access denied'): NextResponse<ApiErrorBody> {
  return apiError('forbidden', message, 403);
}

export function notFound(message = 'Resource not found'): NextResponse<ApiErrorBody> {
  return apiError('not_found', message, 404);
}

export function rateLimited(message = 'Too many requests'): NextResponse<ApiErrorBody> {
  return apiError('rate_limit_exceeded', message, 429);
}

export function serverError(message = 'Internal server error'): NextResponse<ApiErrorBody> {
  return apiError('internal_error', message, 500);
}

// ── CSRF Protection ──
// Validates that state-changing requests come from our own origin
export function validateOrigin(req: Request): boolean {
  const origin = req.headers.get('origin');
  const referer = req.headers.get('referer');

  // Allow requests with no origin (same-origin requests from some browsers, server-side)
  if (!origin && !referer) return true;

  const allowedOrigins = [
    process.env.NEXTAUTH_URL || 'http://localhost:3000',
  ].map(u => {
    try { return new URL(u).origin; }
    catch { return u; }
  });

  // Also allow localhost in development
  if (process.env.NODE_ENV === 'development') {
    allowedOrigins.push('http://localhost:3000', 'http://127.0.0.1:3000');
  }

  if (origin && allowedOrigins.includes(origin)) return true;
  if (referer) {
    try {
      const refOrigin = new URL(referer).origin;
      if (allowedOrigins.includes(refOrigin)) return true;
    } catch { /* invalid referer */ }
  }

  return false;
}

export function csrfFailed(): NextResponse<ApiErrorBody> {
  return apiError('csrf_failed', 'Request origin not allowed', 403);
}
