import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createUser, getUserByEmail } from '@/lib/db';
import { rateLimit, rateLimitHeaders, RATE_LIMITS } from '@/lib/rate-limit';

const RegisterSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name must be under 100 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  company: z.string().max(200, 'Company name too long').optional(),
  role: z.enum(['EXPORTER', 'IMPORTER', 'CHA', 'FREIGHT_FORWARDER', 'MANUFACTURER']).optional(),
  // B2B Marketplace fields
  userType: z.enum(['indian_exporter', 'global_buyer']).optional(),
  country: z.string().max(100).optional(),
  companyWebsite: z.string().max(500).optional(),
  city: z.string().max(100).optional(),
  state: z.string().max(100).optional(),
  exportCategories: z.array(z.string()).optional(),
  targetMarkets: z.array(z.string()).optional(),
  languages: z.array(z.string()).optional(),
});

export async function POST(req: Request) {
  try {
    // Rate limit by IP
    const ip = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown';
    const rl = rateLimit(`register:${ip}`, RATE_LIMITS.auth);
    if (!rl.success) {
      return NextResponse.json(
        { error: { code: 'rate_limit_exceeded', message: 'Too many registration attempts. Please try again later.' } },
        { status: 429, headers: rateLimitHeaders(rl) }
      );
    }

    const body = await req.json();
    const parsed = RegisterSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({
        error: {
          code: 'validation_error',
          message: 'Invalid registration data',
          details: parsed.error.issues.map(i => ({
            field: i.path.join('.'),
            message: i.message,
          })),
        },
      }, { status: 422, headers: rateLimitHeaders(rl) });
    }

    const { name, email, password, company, role, userType, country, companyWebsite, city, state, exportCategories, targetMarkets, languages } = parsed.data;

    const existing = getUserByEmail(email);
    if (existing) {
      return NextResponse.json(
        { error: { code: 'email_taken', message: 'Email already registered' } },
        { status: 409, headers: rateLimitHeaders(rl) }
      );
    }

    // For global buyers, set role to IMPORTER and don't require GST/IEC
    const finalRole = userType === 'global_buyer' ? 'IMPORTER' : (role || 'EXPORTER');

    const user = createUser(name, email, password, company, finalRole, {
      userType: userType || 'indian_exporter',
      country: country || (userType === 'global_buyer' ? '' : 'India'),
      companyWebsite,
      city,
      state,
      exportCategories,
      targetMarkets,
      languages,
    });

    return NextResponse.json({ success: true, user }, { status: 201, headers: rateLimitHeaders(rl) });
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { error: { code: 'internal_error', message: 'Registration failed. Please try again.' } },
      { status: 500 }
    );
  }
}
