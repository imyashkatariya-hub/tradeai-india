'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowLeft, Mail, KeyRound, ShieldCheck, CheckCircle } from 'lucide-react';
import { LogoFull } from '@/components/Logo';
import Image from 'next/image';
import toast from 'react-hot-toast';

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<'email' | 'verify' | 'success'>('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRequestOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast.error('Please enter your email');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'request', email }),
      });

      const data = await res.json();

      if (res.status === 429) {
        toast.error(data.error || 'Too many attempts. Please try again later.');
      } else {
        setStep('verify');
        toast.success('If this email is registered, a verification code has been sent.');
      }
    } catch {
      toast.error('Something went wrong. Please try again.');
    }
    setLoading(false);
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp.trim()) {
      toast.error('Please enter the verification code');
      return;
    }
    if (newPassword.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'reset',
          email,
          token: otp.trim(),
          newPassword,
        }),
      });

      const data = await res.json();

      if (data.success) {
        setStep('success');
        toast.success('Password reset successfully!');
      } else {
        toast.error(data.error || 'Failed to reset password');
      }
    } catch {
      toast.error('Something went wrong. Please try again.');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-content-bg flex items-center justify-center px-6">
      <div className="absolute inset-0 pointer-events-none" style={{
        backgroundImage: 'linear-gradient(rgba(26,94,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(26,94,255,0.04) 1px, transparent 1px)',
        backgroundSize: '48px 48px',
      }} />

      <div className="relative z-10 w-full max-w-md">
        <Link href="/login" className="inline-flex items-center gap-2 text-text-secondary hover:text-teal text-sm mb-8 transition-colors">
          <ArrowLeft size={16} /> Back to login
        </Link>

        <div className="bg-white border border-border-light rounded-2xl p-8 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <Image src="/icons/3d/auth-forgot.png" alt="Reset Password" width={48} height={48} className="object-contain" />
            <LogoFull />
          </div>

          {/* Step indicator */}
          {step !== 'success' && (
            <div className="flex items-center gap-2 mt-4 mb-6">
              <div className={`flex-1 h-1 rounded-full ${step === 'email' || step === 'verify' ? 'bg-saffron' : 'bg-border-light'}`} />
              <div className={`flex-1 h-1 rounded-full ${step === 'verify' ? 'bg-saffron' : 'bg-border-light'}`} />
            </div>
          )}

          {/* Success State */}
          {step === 'success' && (
            <div className="text-center py-6">
              <div className="w-16 h-16 rounded-full bg-green-brand/10 border border-green-light/20 flex items-center justify-center mx-auto mb-4">
                <CheckCircle size={32} className="text-green-light" />
              </div>
              <h2 className="font-heading text-xl font-bold text-text-primary mb-2">Password Reset!</h2>
              <p className="text-text-secondary text-sm mb-6">Your password has been updated successfully. You can now sign in with your new password.</p>
              <Link
                href="/login"
                className="w-full bg-saffron hover:bg-saffron-light text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all"
              >
                <KeyRound size={18} /> Sign In Now
              </Link>
            </div>
          )}

          {/* Step 1: Email */}
          {step === 'email' && (
            <>
              <p className="text-text-secondary text-sm mb-6">Enter your registered email address. We&apos;ll send a verification code to reset your password.</p>
              <form onSubmit={handleRequestOTP} className="space-y-4">
                <div>
                  <label className="text-text-primary text-sm font-medium block mb-1.5">Email Address</label>
                  <div className="relative">
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-gray-50 border border-border-light rounded-xl px-4 py-3 pl-11 text-text-primary placeholder:text-text-secondary/50 focus:outline-none focus:border-blue-brand/50 transition-colors"
                      placeholder="you@company.com"
                      required
                    />
                    <Mail size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-secondary/50" />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-saffron hover:bg-saffron-light text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                >
                  {loading ? (
                    <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    'Send Verification Code →'
                  )}
                </button>
              </form>
            </>
          )}

          {/* Step 2: Verify OTP & Reset */}
          {step === 'verify' && (
            <>
              <div className="flex items-center gap-2 bg-blue-brand/10 border border-blue-brand/20 rounded-xl p-3 mb-5">
                <ShieldCheck size={18} className="text-blue-light flex-shrink-0" />
                <p className="text-blue-light text-xs">Enter the 6-digit verification code sent to your email. Code expires in 15 minutes.</p>
              </div>

              <form onSubmit={handleResetPassword} className="space-y-4">
                <div>
                  <label className="text-text-primary text-sm font-medium block mb-1.5">Registered Email</label>
                  <input
                    type="email"
                    value={email}
                    disabled
                    className="w-full bg-gray-100 border border-border-light rounded-xl px-4 py-3 text-text-secondary cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="text-text-primary text-sm font-medium block mb-1.5">Verification Code</label>
                  <input
                    type="text"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    className="w-full bg-gray-50 border border-border-light rounded-xl px-4 py-3 text-text-primary placeholder:text-text-secondary/50 focus:outline-none focus:border-blue-brand/50 transition-colors text-center text-2xl tracking-[0.5em] font-mono"
                    placeholder="000000"
                    maxLength={6}
                    required
                  />
                </div>

                <div>
                  <label className="text-text-primary text-sm font-medium block mb-1.5">New Password</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full bg-gray-50 border border-border-light rounded-xl px-4 py-3 text-text-primary placeholder:text-text-secondary/50 focus:outline-none focus:border-blue-brand/50 transition-colors"
                    placeholder="Min 8 characters"
                    minLength={8}
                    required
                  />
                </div>

                <div>
                  <label className="text-text-primary text-sm font-medium block mb-1.5">Confirm New Password</label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full bg-gray-50 border border-border-light rounded-xl px-4 py-3 text-text-primary placeholder:text-text-secondary/50 focus:outline-none focus:border-blue-brand/50 transition-colors"
                    placeholder="Re-enter new password"
                    minLength={8}
                    required
                  />
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => { setStep('email'); setOtp(''); }}
                    className="flex-1 bg-gray-50 hover:bg-gray-100 text-text-primary py-3 rounded-xl font-medium border border-border-light transition-all"
                  >
                    ← Back
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 bg-saffron hover:bg-saffron-light text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                  >
                    {loading ? (
                      <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        <KeyRound size={18} /> Reset Password
                      </>
                    )}
                  </button>
                </div>
              </form>
            </>
          )}

          {step !== 'success' && (
            <p className="text-text-secondary text-sm text-center mt-6">
              Remember your password?{' '}
              <Link href="/login" className="text-saffron hover:text-saffron-light font-medium">
                Sign In
              </Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
