'use client';

import { signIn } from 'next-auth/react';
import Link from 'next/link';
import { useState, Suspense } from 'react';
import { Eye, EyeOff, ArrowLeft } from 'lucide-react';
import Image from 'next/image';
import { LogoFull } from '@/components/Logo';
import { useRouter, useSearchParams } from 'next/navigation';
import toast from 'react-hot-toast';

function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const result = await signIn('credentials', {
      email,
      password,
      redirect: false,
    });

    setLoading(false);

    if (result?.error) {
      toast.error('Invalid email or password');
    } else {
      toast.success('Welcome back!');
      const raw = searchParams.get('callbackUrl') || '/dashboard';
      // Prevent open redirect: only allow relative paths, block protocol-relative URLs
      const callbackUrl = (raw.startsWith('/') && !raw.startsWith('//')) ? raw : '/dashboard';
      router.push(callbackUrl);
    }
  };

  return (
    <div className="min-h-screen bg-content-bg flex items-center justify-center px-6">
      <div className="absolute inset-0 pointer-events-none" style={{
        backgroundImage: 'linear-gradient(rgba(226,232,240,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(226,232,240,0.5) 1px, transparent 1px)',
        backgroundSize: '48px 48px',
      }} />

      <div className="relative z-10 w-full max-w-md">
        <Link href="/" className="inline-flex items-center gap-2 text-text-secondary hover:text-teal text-sm mb-8 transition-colors">
          <ArrowLeft size={16} /> Back to home
        </Link>

        <div className="bg-white border border-border-light rounded-2xl p-8" style={{ boxShadow: '0 4px 24px rgba(0,0,0,0.08), 0 1px 4px rgba(0,0,0,0.04)' }}>
          <div className="flex items-center gap-3 mb-2">
            <Image src="/icons/3d/auth-login.png" alt="Login" width={48} height={48} className="object-contain" />
            <LogoFull />
          </div>
          <p className="text-text-secondary text-sm mb-8">Sign in to your account</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="text-text-primary text-sm font-medium block mb-1.5">Email</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white border border-border-light rounded-xl px-4 py-3 text-text-primary placeholder:text-gray-400 focus:outline-none focus:border-teal/50 transition-colors input-glow"
                placeholder="you@company.com"
                autoComplete="email"
                required
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="password" className="text-text-primary text-sm font-medium">Password</label>
                <Link href="/forgot-password" className="text-teal hover:text-teal-dark text-xs font-medium transition-colors">
                  Forgot Password?
                </Link>
              </div>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-white border border-border-light rounded-xl px-4 py-3 text-text-primary placeholder:text-gray-400 focus:outline-none focus:border-teal/50 transition-colors pr-12 input-glow"
                  placeholder="Enter password"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-teal p-1"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-saffron to-saffron-light hover:from-saffron-light hover:to-saffron text-white py-3 rounded-full font-semibold flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:-translate-y-0.5 hover:shadow-lg hover:shadow-saffron/30 btn-glow"
            >
              {loading ? (
                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  Sign In
                </>
              )}
            </button>
          </form>

          <p className="text-text-secondary text-sm text-center mt-6">
            Don&apos;t have an account?{' '}
            <Link href="/register" className="text-teal hover:text-teal-dark font-medium">
              Register Free
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-content-bg flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-teal/30 border-t-teal rounded-full animate-spin" />
      </div>
    }>
      <LoginForm />
    </Suspense>
  );
}
