import { NextResponse } from 'next/server';
import { getUserByEmail, resetUserPassword, createPasswordResetToken, verifyPasswordResetToken, countRecentResetAttempts } from '@/lib/db';

// Step 1: Request OTP — POST { action: 'request', email }
// Step 2: Verify OTP & reset — POST { action: 'reset', email, token, newPassword }

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { action } = body;

    if (action === 'request') {
      return handleRequestOTP(body.email);
    } else if (action === 'reset') {
      return handleReset(body.email, body.token, body.newPassword);
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error('Reset password error:', error);
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 });
  }
}

function handleRequestOTP(email: string) {
  if (!email) {
    return NextResponse.json({ error: 'Email is required' }, { status: 400 });
  }

  // Rate limit: max 3 OTP requests per email per hour
  const recentAttempts = countRecentResetAttempts(email);
  if (recentAttempts >= 3) {
    return NextResponse.json({ error: 'Too many reset attempts. Please try again in an hour.' }, { status: 429 });
  }

  // Always return success to prevent email enumeration
  const user = getUserByEmail(email);
  if (!user) {
    return NextResponse.json({
      success: true,
      message: 'If this email is registered, a verification code has been sent.',
    });
  }

  const otp = createPasswordResetToken(email);

  // In production: send OTP via email (e.g. SendGrid, AWS SES, Resend)
  // For now, log it server-side only (never expose to client)
  // Never log OTP values in production — redact for security
  console.log(`[TradeAI] Password reset OTP sent to ${email.replace(/(.{2}).*(@.*)/, '$1***$2')}`);

  return NextResponse.json({
    success: true,
    message: 'If this email is registered, a verification code has been sent.',
  });
}

function handleReset(email: string, token: string, newPassword: string) {
  if (!email || !token || !newPassword) {
    return NextResponse.json({ error: 'Email, verification code, and new password are required' }, { status: 400 });
  }

  if (newPassword.length < 8) {
    return NextResponse.json({ error: 'Password must be at least 8 characters' }, { status: 400 });
  }

  // Verify the OTP token
  const isValid = verifyPasswordResetToken(email, token);
  if (!isValid) {
    return NextResponse.json({ error: 'Invalid or expired verification code. Please request a new one.' }, { status: 400 });
  }

  // Reset the password
  const success = resetUserPassword(email, newPassword);
  if (!success) {
    return NextResponse.json({ error: 'Failed to reset password. Please try again.' }, { status: 500 });
  }

  return NextResponse.json({
    success: true,
    message: 'Password has been reset successfully! You can now sign in with your new password.',
  });
}
