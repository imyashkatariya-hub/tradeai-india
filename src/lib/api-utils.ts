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
