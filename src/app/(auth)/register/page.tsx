'use client';

import { signIn } from 'next-auth/react';
import Link from 'next/link';
import { useState } from 'react';
import { UserPlus, ArrowLeft, CheckCircle } from 'lucide-react';
import { LogoFull } from '@/components/Logo';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
  });
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreed) {
      toast.error('Please agree to the Terms & Privacy Policy');
      return;
    }
    setLoading(true);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error?.message || data.error || 'Registration failed');
        setLoading(false);
        return;
      }

      // Auto sign in
      const result = await signIn('credentials', {
        email: formData.email,
        password: formData.password,
        redirect: false,
      });

      if (result?.error) {
        toast.error('Account created but sign-in failed. Please login.');
        router.push('/login');
      } else {
        toast.success('Welcome to TradeAI India!');
        router.push('/dashboard');
      }
    } catch {
      toast.error('Something went wrong. Please try again.');
    }

    setLoading(false);
  };

  const freeBenefits = [
    '8 AI-powered trade tools',
    '10 tool queries per 15 days',
    '10 TradeGuide conversations per 15 days',
    'No credit card required',
  ];

  return (
    <div className="min-h-screen bg-navy flex items-center justify-center px-6 py-12">
      <div className="absolute inset-0 pointer-events-none" style={{
        backgroundImage: 'linear-gradient(rgba(26,94,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(26,94,255,0.04) 1px, transparent 1px)',
        backgroundSize: '48px 48px',
      }} />

      <div className="relative z-10 w-full max-w-md">
        <Link href="/" className="inline-flex items-center gap-2 text-gray-text hover:text-white-off text-sm mb-8 transition-colors">
          <ArrowLeft size={16} /> Back to home
        </Link>

        <div className="bg-navy-light border border-white/8 rounded-2xl p-8">
          <div className="mb-2">
            <LogoFull />
          </div>
          <p className="text-gray-text text-sm mb-6">Create your free account — start trading smarter in 30 seconds</p>

          {/* Free tier benefits */}
          <div className="bg-white/[0.03] border border-white/8 rounded-xl p-4 mb-6">
            <p className="text-white-off text-xs font-semibold mb-2">FREE PLAN INCLUDES:</p>
            <div className="space-y-1.5">
              {freeBenefits.map(b => (
                <div key={b} className="flex items-center gap-2 text-gray-text text-xs">
                  <CheckCircle size={13} className="text-green-400 flex-shrink-0" />
                  <span>{b}</span>
                </div>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-white-off text-sm font-medium block mb-1.5">Full Name *</label>
              <input
                name="name"
                type="text"
                value={formData.name}
                onChange={handleChange}
                className="w-full bg-navy border border-white/10 rounded-xl px-4 py-3 text-white-off placeholder:text-gray-text/50 focus:outline-none focus:border-blue-brand/50"
                placeholder="Rajesh Kumar"
                required
              />
            </div>

            <div>
              <label className="text-white-off text-sm font-medium block mb-1.5">Email *</label>
              <input
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full bg-navy border border-white/10 rounded-xl px-4 py-3 text-white-off placeholder:text-gray-text/50 focus:outline-none focus:border-blue-brand/50"
                placeholder="you@company.com"
                required
              />
            </div>

            <div>
              <label className="text-white-off text-sm font-medium block mb-1.5">Password *</label>
              <input
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                className="w-full bg-navy border border-white/10 rounded-xl px-4 py-3 text-white-off placeholder:text-gray-text/50 focus:outline-none focus:border-blue-brand/50"
                placeholder="Min 8 characters"
                minLength={8}
                required
              />
            </div>

            <div>
              <label className="text-white-off text-sm font-medium block mb-1.5">Mobile Number <span className="text-gray-text font-normal">(optional)</span></label>
              <input
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={handleChange}
                className="w-full bg-navy border border-white/10 rounded-xl px-4 py-3 text-white-off placeholder:text-gray-text/50 focus:outline-none focus:border-blue-brand/50"
                placeholder="+91 98765 43210"
              />
            </div>

            {/* Terms checkbox */}
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded border-white/20 bg-navy accent-saffron"
              />
              <span className="text-gray-text text-xs leading-relaxed">
                I agree to the{' '}
                <Link href="/terms" className="text-saffron hover:underline">Terms of Service</Link>
                {' '}&{' '}
                <Link href="/privacy" className="text-saffron hover:underline">Privacy Policy</Link>
              </span>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-saffron hover:bg-saffron-light text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              {loading ? (
                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <UserPlus size={18} /> Create Free Account
                </>
              )}
            </button>
          </form>

          <p className="text-gray-text text-sm text-center mt-6">
            Already have an account?{' '}
            <Link href="/login" className="text-saffron hover:text-saffron-light font-medium">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
