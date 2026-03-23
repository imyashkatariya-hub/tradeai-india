'use client';

import { signIn } from 'next-auth/react';
import Link from 'next/link';
import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  Building2,
  Globe,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  Zap,
  Loader2,
} from 'lucide-react';
import { LogoFull } from '@/components/Logo';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh',
  'Jammu & Kashmir', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh',
  'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland',
  'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
  'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
];

const EXPORT_CATEGORIES = [
  'Textiles', 'Spices', 'Chemicals', 'Machinery', 'Pharmaceuticals',
  'Gems & Jewelry', 'Agriculture', 'Electronics', 'Handicrafts',
  'Leather', 'Auto Parts', 'Food Products',
];

const TARGET_MARKETS = [
  'UAE', 'USA', 'UK', 'Germany', 'China', 'Saudi Arabia', 'France',
  'Japan', 'Brazil', 'Australia', 'Canada', 'Africa', 'South East Asia',
  'Middle East', 'Europe',
];

const BENEFITS = [
  { icon: Zap, text: 'Access 18 AI-powered trade tools' },
  { icon: Globe, text: 'Get discovered by global buyers' },
  { icon: ShieldCheck, text: 'Verified exporter badge with GST + IEC' },
  { icon: Sparkles, text: 'AI-matched buyer leads' },
  { icon: Star, text: 'Trust score to build credibility' },
  { icon: Users, text: 'Free to start \u2014 no credit card required' },
];

export default function ExporterRegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [agreed, setAgreed] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    company: '',
    companyWebsite: '',
    city: '',
    state: '',
    yearsInBusiness: '',
    exportCategories: [] as string[],
    targetMarkets: [] as string[],
    gstin: '',
    iecCode: '',
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const toggleArrayField = (
    field: 'exportCategories' | 'targetMarkets',
    value: string
  ) => {
    setFormData((prev) => {
      const arr = prev[field];
      return {
        ...prev,
        [field]: arr.includes(value)
          ? arr.filter((v) => v !== value)
          : [...arr, value],
      };
    });
  };

  const validateStep1 = () => {
    if (!formData.name.trim()) { toast.error('Full name is required'); return false; }
    if (!formData.email.trim()) { toast.error('Email is required'); return false; }
    if (!formData.password || formData.password.length < 8) { toast.error('Password must be at least 8 characters'); return false; }
    if (!formData.company.trim()) { toast.error('Company name is required'); return false; }
    return true;
  };

  const validateStep2 = () => {
    if (!formData.city.trim()) { toast.error('City is required'); return false; }
    if (!formData.state) { toast.error('State is required'); return false; }
    return true;
  };

  const nextStep = () => {
    if (step === 1 && !validateStep1()) return;
    if (step === 2 && !validateStep2()) return;
    setStep((s) => Math.min(s + 1, 3));
  };

  const prevStep = () => setStep((s) => Math.max(s - 1, 1));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!agreed) {
      toast.error('Please agree to the Terms & Privacy Policy');
      return;
    }

    // Validate GSTIN if provided
    if (formData.gstin && formData.gstin.length !== 15) {
      toast.error('GSTIN must be exactly 15 characters');
      return;
    }

    // Validate IEC if provided
    if (formData.iecCode && formData.iecCode.length !== 10) {
      toast.error('IEC Code must be exactly 10 characters');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password: formData.password,
          phone: formData.phone,
          company: formData.company,
          userType: 'indian_exporter',
          companyWebsite: formData.companyWebsite,
          city: formData.city,
          state: formData.state,
          exportCategories: formData.exportCategories,
          targetMarkets: formData.targetMarkets,
          ...(formData.yearsInBusiness && {
            yearsInBusiness: Number(formData.yearsInBusiness),
          }),
          ...(formData.gstin && { gstin: formData.gstin }),
          ...(formData.iecCode && { iecCode: formData.iecCode }),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error?.message || data.error || 'Registration failed');
        setLoading(false);
        return;
      }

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

  const inputClass =
    'w-full bg-gray-50 border border-border-light rounded-xl px-4 py-3 text-text-primary placeholder:text-text-secondary/50 focus:outline-none focus:border-saffron/50 transition-colors';
  const labelClass = 'text-text-primary text-sm font-medium block mb-1.5';

  return (
    <div className="min-h-screen bg-content-bg">
      {/* Grid background */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(rgba(26,94,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(26,94,255,0.04) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-6 py-8 lg:py-12">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-text-secondary hover:text-teal text-sm mb-8 transition-colors"
        >
          <ArrowLeft size={16} /> Back to home
        </Link>

        <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">
          {/* LEFT SIDE — Registration Form */}
          <div className="flex-1 max-w-2xl">
            <div className="bg-white border border-border-light rounded-2xl p-6 sm:p-8 shadow-sm">
              <div className="mb-2">
                <LogoFull />
              </div>
              <h1 className="text-text-primary text-2xl font-bold mt-4 mb-1">
                Register as Indian Exporter
              </h1>
              <p className="text-text-secondary text-sm mb-6">
                Get verified, list products, and connect with global buyers
              </p>

              {/* Step Indicator */}
              <div className="flex items-center gap-2 mb-8">
                {[1, 2, 3].map((s) => (
                  <div key={s} className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (s < step) setStep(s);
                      }}
                      className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-semibold transition-all ${
                        s === step
                          ? 'bg-saffron text-white'
                          : s < step
                          ? 'bg-saffron/20 text-saffron cursor-pointer'
                          : 'bg-gray-50 text-text-secondary'
                      }`}
                    >
                      {s < step ? <CheckCircle size={16} /> : s}
                    </button>
                    <span
                      className={`text-xs hidden sm:inline ${
                        s === step ? 'text-text-primary font-medium' : 'text-text-secondary'
                      }`}
                    >
                      {s === 1
                        ? 'Basic Info'
                        : s === 2
                        ? 'Business Details'
                        : 'Verification'}
                    </span>
                    {s < 3 && (
                      <div
                        className={`w-8 sm:w-12 h-px ${
                          s < step ? 'bg-saffron/40' : 'bg-border-light'
                        }`}
                      />
                    )}
                  </div>
                ))}
              </div>

              <form onSubmit={handleSubmit}>
                {/* Step 1 — Basic Info */}
                {step === 1 && (
                  <div className="space-y-4">
                    <div>
                      <label className={labelClass}>
                        Full Name <span className="text-saffron">*</span>
                      </label>
                      <input
                        name="name"
                        type="text"
                        value={formData.name}
                        onChange={handleChange}
                        className={inputClass}
                        placeholder="Rajesh Kumar"
                        required
                      />
                    </div>

                    <div>
                      <label className={labelClass}>
                        Email <span className="text-saffron">*</span>
                      </label>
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

                    <div>
                      <label className={labelClass}>
                        Password <span className="text-saffron">*</span>
                      </label>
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
                      <label className={labelClass}>
                        Mobile Number{' '}
                        <span className="text-text-secondary font-normal">(optional)</span>
                      </label>
                      <div className="flex gap-2">
                        <span className="flex items-center justify-center bg-gray-50 border border-border-light rounded-xl px-3 text-text-secondary text-sm">
                          +91
                        </span>
                        <input
                          name="phone"
                          type="tel"
                          value={formData.phone}
                          onChange={handleChange}
                          className={inputClass}
                          placeholder="98765 43210"
                        />
                      </div>
                    </div>

                    <div>
                      <label className={labelClass}>
                        Company Name <span className="text-saffron">*</span>
                      </label>
                      <input
                        name="company"
                        type="text"
                        value={formData.company}
                        onChange={handleChange}
                        className={inputClass}
                        placeholder="ABC Exports Pvt Ltd"
                        required
                      />
                    </div>

                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={nextStep}
                        className="w-full bg-saffron hover:bg-saffron-light text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all"
                      >
                        Continue <ArrowRight size={18} />
                      </button>
                    </div>
                  </div>
                )}

                {/* Step 2 — Business Details */}
                {step === 2 && (
                  <div className="space-y-4">
                    <div>
                      <label className={labelClass}>
                        Company Website{' '}
                        <span className="text-text-secondary font-normal">(optional)</span>
                      </label>
                      <input
                        name="companyWebsite"
                        type="url"
                        value={formData.companyWebsite}
                        onChange={handleChange}
                        className={inputClass}
                        placeholder="https://www.yourcompany.com"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className={labelClass}>
                          City <span className="text-saffron">*</span>
                        </label>
                        <input
                          name="city"
                          type="text"
                          value={formData.city}
                          onChange={handleChange}
                          className={inputClass}
                          placeholder="e.g. Mumbai"
                          required
                        />
                      </div>

                      <div>
                        <label className={labelClass}>
                          State <span className="text-saffron">*</span>
                        </label>
                        <select
                          name="state"
                          value={formData.state}
                          onChange={handleChange}
                          className={`${inputClass} ${
                            !formData.state ? 'text-text-secondary/50' : ''
                          }`}
                          required
                        >
                          <option value="" disabled>
                            Select state
                          </option>
                          {INDIAN_STATES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className={labelClass}>
                        Years in Business{' '}
                        <span className="text-text-secondary font-normal">(optional)</span>
                      </label>
                      <input
                        name="yearsInBusiness"
                        type="number"
                        min={0}
                        max={200}
                        value={formData.yearsInBusiness}
                        onChange={handleChange}
                        className={inputClass}
                        placeholder="e.g. 5"
                      />
                    </div>

                    {/* Export Categories */}
                    <div>
                      <label className={labelClass}>Export Categories</label>
                      <p className="text-text-secondary text-xs mb-2">
                        Select all that apply
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {EXPORT_CATEGORIES.map((cat) => (
                          <label
                            key={cat}
                            className={`flex items-center gap-2 px-3 py-2 rounded-lg border cursor-pointer text-sm transition-all ${
                              formData.exportCategories.includes(cat)
                                ? 'border-saffron/50 bg-saffron/10 text-text-primary'
                                : 'border-border-light bg-gray-50 text-text-secondary hover:border-gray-300'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={formData.exportCategories.includes(cat)}
                              onChange={() =>
                                toggleArrayField('exportCategories', cat)
                              }
                              className="sr-only"
                            />
                            <div
                              className={`w-4 h-4 rounded flex items-center justify-center flex-shrink-0 ${
                                formData.exportCategories.includes(cat)
                                  ? 'bg-saffron'
                                  : 'border border-gray-300 bg-white'
                              }`}
                            >
                              {formData.exportCategories.includes(cat) && (
                                <CheckCircle size={12} className="text-white" />
                              )}
                            </div>
                            <span className="truncate">{cat}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Target Markets */}
                    <div>
                      <label className={labelClass}>Target Export Markets</label>
                      <p className="text-text-secondary text-xs mb-2">
                        Select all that apply
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {TARGET_MARKETS.map((market) => (
                          <label
                            key={market}
                            className={`flex items-center gap-2 px-3 py-2 rounded-lg border cursor-pointer text-sm transition-all ${
                              formData.targetMarkets.includes(market)
                                ? 'border-saffron/50 bg-saffron/10 text-text-primary'
                                : 'border-border-light bg-gray-50 text-text-secondary hover:border-gray-300'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={formData.targetMarkets.includes(market)}
                              onChange={() =>
                                toggleArrayField('targetMarkets', market)
                              }
                              className="sr-only"
                            />
                            <div
                              className={`w-4 h-4 rounded flex items-center justify-center flex-shrink-0 ${
                                formData.targetMarkets.includes(market)
                                  ? 'bg-saffron'
                                  : 'border border-gray-300 bg-white'
                              }`}
                            >
                              {formData.targetMarkets.includes(market) && (
                                <CheckCircle size={12} className="text-white" />
                              )}
                            </div>
                            <span className="truncate">{market}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div className="flex gap-3 pt-2">
                      <button
                        type="button"
                        onClick={prevStep}
                        className="flex-1 border border-border-light text-text-secondary hover:text-teal py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all"
                      >
                        <ArrowLeft size={18} /> Back
                      </button>
                      <button
                        type="button"
                        onClick={nextStep}
                        className="flex-[2] bg-saffron hover:bg-saffron-light text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all"
                      >
                        Continue <ArrowRight size={18} />
                      </button>
                    </div>
                  </div>
                )}

                {/* Step 3 — Verification */}
                {step === 3 && (
                  <div className="space-y-4">
                    <div className="bg-gray-50 border border-border-light rounded-xl p-4 mb-2">
                      <div className="flex items-start gap-3">
                        <ShieldCheck
                          size={20}
                          className="text-saffron flex-shrink-0 mt-0.5"
                        />
                        <div>
                          <p className="text-text-primary text-sm font-medium mb-1">
                            Verification is optional
                          </p>
                          <p className="text-text-secondary text-xs leading-relaxed">
                            You can skip this step and verify later from your
                            dashboard. Verified exporters get a trust badge and
                            higher visibility to buyers.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className={labelClass}>
                        GSTIN{' '}
                        <span className="text-text-secondary font-normal">(optional)</span>
                      </label>
                      <input
                        name="gstin"
                        type="text"
                        value={formData.gstin}
                        onChange={handleChange}
                        className={inputClass}
                        placeholder="22AAAAA0000A1Z5"
                        maxLength={15}
                      />
                      <p className="text-text-secondary/60 text-xs mt-1">
                        15-character GST Identification Number
                      </p>
                    </div>

                    <div>
                      <label className={labelClass}>
                        IEC Code{' '}
                        <span className="text-text-secondary font-normal">(optional)</span>
                      </label>
                      <input
                        name="iecCode"
                        type="text"
                        value={formData.iecCode}
                        onChange={handleChange}
                        className={inputClass}
                        placeholder="AAACT1234A"
                        maxLength={10}
                      />
                      <p className="text-text-secondary/60 text-xs mt-1">
                        10-character Import Export Code
                      </p>
                    </div>

                    {/* Terms checkbox */}
                    <label className="flex items-start gap-2.5 cursor-pointer pt-2">
                      <input
                        type="checkbox"
                        checked={agreed}
                        onChange={(e) => setAgreed(e.target.checked)}
                        className="mt-0.5 w-4 h-4 rounded border-gray-300 bg-white accent-saffron"
                      />
                      <span className="text-text-secondary text-xs leading-relaxed">
                        I agree to the{' '}
                        <Link
                          href="/terms"
                          className="text-saffron hover:underline"
                        >
                          Terms of Service
                        </Link>
                        {' '}&{' '}
                        <Link
                          href="/privacy"
                          className="text-saffron hover:underline"
                        >
                          Privacy Policy
                        </Link>
                      </span>
                    </label>

                    <div className="flex gap-3 pt-2">
                      <button
                        type="button"
                        onClick={prevStep}
                        className="flex-1 border border-border-light text-text-secondary hover:text-teal py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all"
                      >
                        <ArrowLeft size={18} /> Back
                      </button>
                      <button
                        type="submit"
                        disabled={loading}
                        className="flex-[2] bg-saffron hover:bg-saffron-light text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {loading ? (
                          <Loader2 size={20} className="animate-spin" />
                        ) : (
                          <>
                            <Building2 size={18} /> Create Exporter Account
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </form>
            </div>
          </div>

          {/* RIGHT SIDE — Benefits */}
          <div className="lg:w-[380px] flex-shrink-0">
            <div className="lg:sticky lg:top-12 space-y-6">
              <div className="bg-white border border-border-light rounded-2xl p-6 shadow-sm">
                <h2 className="text-text-primary text-lg font-bold mb-5">
                  Why Register on TradeAI?
                </h2>
                <div className="space-y-4">
                  {BENEFITS.map((b) => (
                    <div key={b.text} className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-lg bg-saffron/10 flex items-center justify-center flex-shrink-0">
                        <b.icon size={16} className="text-saffron" />
                      </div>
                      <span className="text-text-secondary text-sm leading-relaxed pt-1">
                        {b.text}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Testimonial */}
              <div className="bg-gray-50 border border-border-light rounded-2xl p-6">
                <div className="flex gap-1 mb-3">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      size={14}
                      className="text-saffron fill-saffron"
                    />
                  ))}
                </div>
                <p className="text-text-secondary text-sm leading-relaxed italic mb-3">
                  &ldquo;TradeAI helped us find 3 new buyers in UAE within a
                  month. The AI tools saved us hours of manual work.&rdquo;
                </p>
                <p className="text-text-primary text-sm font-medium">
                  Rajesh K.
                </p>
                <p className="text-text-secondary text-xs">Mumbai Exporter</p>
              </div>

              {/* Links */}
              <div className="space-y-3 text-center">
                <p className="text-text-secondary text-sm">
                  Already have an account?{' '}
                  <Link
                    href="/login"
                    className="text-saffron hover:text-saffron-light font-medium"
                  >
                    Sign In
                  </Link>
                </p>
                <p className="text-text-secondary text-sm">
                  Looking to buy?{' '}
                  <Link
                    href="/register"
                    className="text-saffron hover:text-saffron-light font-medium"
                  >
                    Register as Buyer
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
