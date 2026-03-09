'use client';

import { signIn } from 'next-auth/react';
import Link from 'next/link';
import { useState } from 'react';
import { UserPlus, ArrowLeft, Building2 } from 'lucide-react';
import { LogoFull } from '@/components/Logo';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    company: '',
    role: 'EXPORTER',
    gstin: '',
    iecCode: '',
  });
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || 'Registration failed');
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
          <p className="text-gray-text text-sm mb-6">Create your free account</p>

          {/* Step indicator */}
          <div className="flex items-center gap-2 mb-8">
            <div className={`flex-1 h-1 rounded-full ${step >= 1 ? 'bg-saffron' : 'bg-white/10'}`} />
            <div className={`flex-1 h-1 rounded-full ${step >= 2 ? 'bg-saffron' : 'bg-white/10'}`} />
          </div>

          <form onSubmit={handleSubmit}>
            {step === 1 && (
              <div className="space-y-4 animate-fade-in">
                <div>
                  <label className="text-white-off text-sm font-medium block mb-1.5">Full Name</label>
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
                  <label className="text-white-off text-sm font-medium block mb-1.5">Email</label>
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
                  <label className="text-white-off text-sm font-medium block mb-1.5">Password</label>
                  <input
                    name="password"
                    type="password"
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full bg-navy border border-white/10 rounded-xl px-4 py-3 text-white-off placeholder:text-gray-text/50 focus:outline-none focus:border-blue-brand/50"
                    placeholder="Min 6 characters"
                    minLength={6}
                    required
                  />
                </div>

                <div>
                  <label className="text-white-off text-sm font-medium block mb-1.5">Company Name</label>
                  <input
                    name="company"
                    type="text"
                    value={formData.company}
                    onChange={handleChange}
                    className="w-full bg-navy border border-white/10 rounded-xl px-4 py-3 text-white-off placeholder:text-gray-text/50 focus:outline-none focus:border-blue-brand/50"
                    placeholder="Your Company Pvt Ltd"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="w-full bg-saffron hover:bg-saffron-light text-white py-3 rounded-xl font-semibold transition-all"
                >
                  Continue →
                </button>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4 animate-fade-in">
                <div>
                  <label className="text-white-off text-sm font-medium block mb-1.5">I am a</label>
                  <select
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    className="w-full bg-navy border border-white/10 rounded-xl px-4 py-3 text-white-off focus:outline-none focus:border-blue-brand/50"
                  >
                    <option value="EXPORTER">Exporter</option>
                    <option value="IMPORTER">Importer</option>
                    <option value="BOTH">Both (Exporter & Importer)</option>
                    <option value="CHA">Customs House Agent (CHA)</option>
                  </select>
                </div>

                <div>
                  <label className="text-white-off text-sm font-medium block mb-1.5">
                    <span className="flex items-center gap-2"><Building2 size={14} /> GSTIN (Optional)</span>
                  </label>
                  <input
                    name="gstin"
                    type="text"
                    value={formData.gstin}
                    onChange={handleChange}
                    className="w-full bg-navy border border-white/10 rounded-xl px-4 py-3 text-white-off placeholder:text-gray-text/50 focus:outline-none focus:border-blue-brand/50"
                    placeholder="22AAAAA0000A1Z5"
                    maxLength={15}
                  />
                  <p className="text-gray-text text-xs mt-1">Add later for Business Verified badge</p>
                </div>

                <div>
                  <label className="text-white-off text-sm font-medium block mb-1.5">IEC Code (Optional)</label>
                  <input
                    name="iecCode"
                    type="text"
                    value={formData.iecCode}
                    onChange={handleChange}
                    className="w-full bg-navy border border-white/10 rounded-xl px-4 py-3 text-white-off placeholder:text-gray-text/50 focus:outline-none focus:border-blue-brand/50"
                    placeholder="0500000000"
                    maxLength={10}
                  />
                  <p className="text-gray-text text-xs mt-1">Import/Export Code from DGFT</p>
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="flex-1 bg-white/6 hover:bg-white/10 text-white-off py-3 rounded-xl font-medium border border-white/10 transition-all"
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
                        <UserPlus size={18} /> Create Account
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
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
