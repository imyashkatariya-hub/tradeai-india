'use client';

import { signIn } from 'next-auth/react';
import Link from 'next/link';
import { useState } from 'react';
import { UserPlus, ArrowLeft, CheckCircle, Globe, Shield, Cpu, Search, MessageSquare } from 'lucide-react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { LogoFull } from '@/components/Logo';

const COUNTRIES = [
  'UAE', 'China', 'USA', 'UK', 'Germany', 'France', 'Brazil', 'Japan',
  'Saudi Arabia', 'Australia', 'Canada', 'Turkey', 'South Korea', 'Indonesia',
  'Malaysia', 'Singapore', 'Netherlands', 'Italy', 'Spain', 'Mexico',
  'Thailand', 'Vietnam', 'Philippines', 'Egypt', 'Nigeria', 'South Africa',
  'Kenya', 'Russia', 'Poland', 'Sweden', 'Norway', 'Denmark', 'Belgium',
  'Switzerland', 'Austria', 'Ireland', 'New Zealand', 'Qatar', 'Kuwait',
  'Bahrain', 'Oman', 'Bangladesh', 'Sri Lanka', 'Nepal', 'Myanmar', 'Pakistan',
];

const LANGUAGES = [
  'English', 'Arabic', 'French', 'Spanish', 'German',
  'Mandarin', 'Portuguese', 'Japanese', 'Hindi',
];

const BENEFITS = [
  { icon: Globe, text: 'Access to 10,000+ verified exporters' },
  { icon: Shield, text: 'Direct factory prices' },
  { icon: CheckCircle, text: 'Quality-assured products with certifications' },
  { icon: Cpu, text: 'AI-powered supplier matching' },
  { icon: MessageSquare, text: 'Secure inquiry system' },
];

export default function BuyerRegisterPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    companyName: '',
    country: '',
    companyWebsite: '',
  });
  const [languages, setLanguages] = useState<string[]>([]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const toggleLanguage = (lang: string) => {
    setLanguages((prev) =>
      prev.includes(lang) ? prev.filter((l) => l !== lang) : [...prev, lang]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      toast.error('Passwords do not match.');
      return;
    }

    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters.');
      toast.error('Password must be at least 8 characters.');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.fullName,
          email: formData.email,
          password: formData.password,
          companyName: formData.companyName,
          country: formData.country,
          companyWebsite: formData.companyWebsite || undefined,
          languages: languages.length > 0 ? languages : undefined,
          userType: 'global_buyer',
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error?.message || data.error || 'Registration failed');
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
        router.push('/marketplace');
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Something went wrong. Please try again.';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    'w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-[14px] text-[#1a1a1a] placeholder:text-gray-400 focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 transition-colors';
  const selectClass =
    'w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-[14px] text-[#1a1a1a] focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 transition-colors appearance-none cursor-pointer bg-white';
  const labelClass = 'text-[13px] font-semibold text-[#373737] block mb-1.5';

  return (
    <div className="min-h-screen bg-[#FAFAFA] px-6 py-12">
      <div className="max-w-5xl mx-auto">
        <Link
          href="/register"
          className="inline-flex items-center gap-2 text-[#6b6b6b] hover:text-[#2563EB] text-[13px] mb-8 transition-colors"
        >
          <ArrowLeft size={16} /> Back to registration options
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Form section */}
          <div className="lg:col-span-3">
            <div className="bg-white border border-gray-200 rounded-xl p-8 shadow-sm">
              <div className="mb-6">
                <LogoFull size="small" />
              </div>
              <h1 className="text-[22px] font-bold text-[#1a1a1a] mb-1">
                Register as a Global Buyer
              </h1>
              <p className="text-[14px] text-[#6b6b6b] mb-6">
                Create a free account to connect with verified Indian exporters. No payment required.
              </p>

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-5 text-red-500 text-[12px]">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Full Name */}
                <div>
                  <label className={labelClass}>Full Name *</label>
                  <input
                    name="fullName"
                    type="text"
                    value={formData.fullName}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="John Smith"
                    required
                  />
                </div>

                {/* Email */}
                <div>
                  <label className={labelClass}>Email *</label>
                  <input
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="you@company.com"
                    required
                  />
                </div>

                {/* Password row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>Password *</label>
                    <input
                      name="password"
                      type="password"
                      value={formData.password}
                      onChange={handleChange}
                      className={inputClass}
                      placeholder="Min 8 characters"
                      minLength={8}
                      required
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Confirm Password *</label>
                    <input
                      name="confirmPassword"
                      type="password"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      className={inputClass}
                      placeholder="Re-enter password"
                      minLength={8}
                      required
                    />
                  </div>
                </div>

                {/* Company Name */}
                <div>
                  <label className={labelClass}>Company Name *</label>
                  <input
                    name="companyName"
                    type="text"
                    value={formData.companyName}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="Your Company Ltd."
                    required
                  />
                </div>

                {/* Country */}
                <div>
                  <label className={labelClass}>Country *</label>
                  <select
                    name="country"
                    value={formData.country}
                    onChange={handleChange}
                    className={selectClass}
                    required
                  >
                    <option value="" disabled>
                      Select your country
                    </option>
                    {COUNTRIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Company Website */}
                <div>
                  <label className={labelClass}>
                    Company Website <span className="text-[#6b6b6b] font-normal">(optional)</span>
                  </label>
                  <input
                    name="companyWebsite"
                    type="url"
                    value={formData.companyWebsite}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="https://yourcompany.com"
                  />
                </div>

                {/* Languages */}
                <div>
                  <label className={labelClass}>
                    Languages <span className="text-[#6b6b6b] font-normal">(select all that apply)</span>
                  </label>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {LANGUAGES.map((lang) => (
                      <label
                        key={lang}
                        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border cursor-pointer transition-colors text-[13px] ${
                          languages.includes(lang)
                            ? 'bg-[#EFF6FF] border-[#2563EB]/40 text-[#2563EB] font-medium'
                            : 'bg-white border-gray-300 text-[#6b6b6b] hover:border-gray-400'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={languages.includes(lang)}
                          onChange={() => toggleLanguage(lang)}
                          className="sr-only"
                        />
                        {lang}
                      </label>
                    ))}
                  </div>
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#F5BA31] hover:bg-[#E5AC25] text-black py-2.5 rounded-lg font-bold text-[14px] flex items-center justify-center gap-2 transition-colors disabled:opacity-50 mt-2"
                >
                  {loading ? (
                    <span className="w-5 h-5 border-2 border-black/20 border-t-black rounded-full animate-spin" />
                  ) : (
                    <>
                      <UserPlus size={16} /> Create Free Account
                    </>
                  )}
                </button>
              </form>

              <div className="border-t border-gray-200 mt-6 pt-5">
                <p className="text-[14px] text-[#6b6b6b] text-center">
                  Already have an account?{' '}
                  <Link href="/login" className="text-[#2563EB] hover:underline font-medium">
                    Sign In
                  </Link>
                </p>
              </div>
            </div>
          </div>

          {/* Benefits sidebar */}
          <div className="lg:col-span-2">
            <div className="bg-white border border-gray-200 rounded-xl p-7 shadow-sm sticky top-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-9 h-9 rounded-lg bg-[#EFF6FF] flex items-center justify-center">
                  <Search size={18} className="text-[#2563EB]" />
                </div>
                <h2 className="text-[16px] font-bold text-[#1a1a1a]">
                  Why Source from India?
                </h2>
              </div>

              <div className="space-y-4">
                {BENEFITS.map((benefit) => (
                  <div key={benefit.text} className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-[#EFF6FF] flex items-center justify-center flex-shrink-0 mt-0.5">
                      <benefit.icon size={15} className="text-[#2563EB]" />
                    </div>
                    <p className="text-[13px] text-[#6b6b6b] leading-relaxed">{benefit.text}</p>
                  </div>
                ))}
              </div>

              <div className="mt-7 pt-5 border-t border-gray-200">
                <p className="text-[#1a1a1a] text-[11px] font-semibold mb-1.5 uppercase tracking-wide">
                  Trusted by buyers in
                </p>
                <p className="text-[#6b6b6b] text-[12px] leading-relaxed">
                  UAE, USA, UK, Germany, Saudi Arabia, Australia, Japan, Singapore and 50+ other countries.
                </p>
              </div>

              <div className="mt-5 bg-[#FAFAFA] border border-gray-200 rounded-lg p-4">
                <p className="text-[#1a1a1a] text-[12px] font-semibold mb-1">100% Free to Register</p>
                <p className="text-[#6b6b6b] text-[12px] leading-relaxed">
                  No subscription, no hidden fees. Post requirements and connect with exporters at no cost.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
