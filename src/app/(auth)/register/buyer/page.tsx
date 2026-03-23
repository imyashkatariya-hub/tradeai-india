'use client';

import { signIn } from 'next-auth/react';
import Link from 'next/link';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { UserPlus, ArrowLeft, CheckCircle, Globe, Shield, Cpu, Search, MessageSquare } from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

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
    'w-full bg-gray-50 border border-border-light rounded-xl px-4 py-3 text-text-primary placeholder:text-text-secondary/50 focus:border-saffron/50 focus:outline-none transition-colors';
  const selectClass =
    'w-full bg-gray-50 border border-border-light rounded-xl px-4 py-3 text-text-primary focus:border-saffron/50 focus:outline-none transition-colors appearance-none cursor-pointer';
  const labelClass = 'text-text-primary text-sm font-medium block mb-1.5';

  return (
    <div className="min-h-screen bg-content-bg px-6 py-12">
      <div className="absolute inset-0 pointer-events-none" style={{
        backgroundImage: 'linear-gradient(rgba(26,94,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(26,94,255,0.04) 1px, transparent 1px)',
        backgroundSize: '48px 48px',
      }} />

      <div className="relative z-10 max-w-5xl mx-auto">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-text-secondary hover:text-teal text-sm mb-8 transition-colors"
        >
          <ArrowLeft size={16} /> Back to home
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Form section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="lg:col-span-3"
          >
            <div className="bg-white border border-border-light rounded-2xl p-8 shadow-sm">
              <div className="flex items-center gap-3 mb-2">
                <Image src="/icons/3d/auth-buyer.png" alt="Buyer" width={48} height={48} className="object-contain" />
                <h1 className="text-2xl font-heading font-bold text-text-primary">
                  Register as a Global Buyer
                </h1>
              </div>
              <p className="text-text-secondary text-sm mb-8">
                Create a free account to connect with verified Indian exporters. No payment required.
              </p>

              {error && (
                <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 mb-6 text-red-400 text-sm">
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
                    Company Website <span className="text-text-secondary font-normal">(optional)</span>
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
                    Languages <span className="text-text-secondary font-normal">(select all that apply)</span>
                  </label>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {LANGUAGES.map((lang) => (
                      <label
                        key={lang}
                        className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg border cursor-pointer transition-colors text-sm ${
                          languages.includes(lang)
                            ? 'bg-saffron/10 border-saffron/40 text-saffron'
                            : 'bg-gray-50 border-border-light text-text-secondary hover:border-gray-300'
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
                  className="w-full bg-saffron hover:bg-saffron-light text-white py-3.5 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all disabled:opacity-50 mt-2"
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

              <p className="text-text-secondary text-sm text-center mt-6">
                Already have an account?{' '}
                <Link href="/login" className="text-saffron hover:text-saffron-light font-medium transition-colors">
                  Sign In
                </Link>
              </p>
            </div>
          </motion.div>

          {/* Benefits sidebar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="lg:col-span-2"
          >
            <div className="bg-gray-50 border border-border-light rounded-2xl p-8 sticky top-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-saffron/10 flex items-center justify-center">
                  <Search size={20} className="text-saffron" />
                </div>
                <h2 className="text-lg font-heading font-bold text-text-primary">
                  Why Source from India?
                </h2>
              </div>

              <div className="space-y-5">
                {BENEFITS.map((benefit) => (
                  <div key={benefit.text} className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-saffron/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <benefit.icon size={16} className="text-saffron" />
                    </div>
                    <p className="text-text-secondary text-sm leading-relaxed">{benefit.text}</p>
                  </div>
                ))}
              </div>

              <div className="mt-8 pt-6 border-t border-border-light">
                <p className="text-text-primary text-xs font-semibold mb-2 uppercase tracking-wide">
                  Trusted by buyers in
                </p>
                <p className="text-text-secondary text-xs leading-relaxed">
                  UAE, USA, UK, Germany, Saudi Arabia, Australia, Japan, Singapore and 50+ other countries.
                </p>
              </div>

              <div className="mt-6 bg-white border border-border-light rounded-xl p-4">
                <p className="text-text-primary text-xs font-semibold mb-1">100% Free to Register</p>
                <p className="text-text-secondary text-xs leading-relaxed">
                  No subscription, no hidden fees. Post requirements and connect with exporters at no cost.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
