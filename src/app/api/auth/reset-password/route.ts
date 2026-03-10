import { NextResponse } from 'next/server';
import { getUserByEmail, resetUserPassword } from '@/lib/db';

export async function POST(req: Request) {
  try {
    const { email, newPassword, securityAnswer } = await req.json();

    if (!email || !newPassword) {
      return NextResponse.json({ error: 'Email and new password are required' }, { status: 400 });
    }

    if (newPassword.length < 6) {
      return NextResponse.json({ error: 'Password must be at least 6 characters' }, { status: 400 });
    }

    // Verify the user exists
    const user = getUserByEmail(email);
    if (!user) {
      // Don't reveal whether email exists for security
      return NextResponse.json({ error: 'If this email is registered, the password has been reset.' }, { status: 200 });
    }

    // Verify security answer (company name)
    const userCompany = (user.company as string || '').toLowerCase().trim();
    const providedAnswer = (securityAnswer || '').toLowerCase().trim();

    if (!providedAnswer || userCompany !== providedAnswer) {
      return NextResponse.json({ error: 'Company name does not match our records. Please try again.' }, { status: 400 });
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
  } catch (error) {
    console.error('Reset password error:', error);
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 });
  }
}
