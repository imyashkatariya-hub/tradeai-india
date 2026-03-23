'use client';

import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Send, CheckCircle, ShieldCheck, LogIn } from 'lucide-react';
import toast from 'react-hot-toast';

const CATEGORIES = [
  'Textiles',
  'Spices',
  'Chemicals',
  'Machinery',
  'Pharmaceuticals',
  'Gems & Jewelry',
  'Agriculture',
  'Electronics',
];

const UNITS = [
  'pieces',
  'kg',
  'MT',
  'liters',
  'sets',
  'containers',
  'cartons',
  'pairs',
  'carats',
];

const CURRENCIES = ['USD', 'EUR', 'GBP', 'AED', 'INR'];

export default function PostRequirementPage() {
  const { data: session, status } = useSession();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    productName: '',
    category: '',
    quantity: '',
    unit: '',
    targetPrice: '',
    currency: 'USD',
    deliveryPort: '',
    deadline: '',
    description: '',
    additionalSpecs: '',
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/marketplace/requirements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productName: formData.productName,
          category: formData.category,
          quantity: Number(formData.quantity),
          unit: formData.unit,
          targetPrice: formData.targetPrice ? Number(formData.targetPrice) : undefined,
          currency: formData.currency,
          deliveryPort: formData.deliveryPort || undefined,
          deadline: formData.deadline || undefined,
          description: formData.description || undefined,
          additionalSpecs: formData.additionalSpecs || undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error?.message || data.error || 'Failed to post requirement');
      }

      setSuccess(true);
      toast.success('Requirement posted successfully!');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Something went wrong. Please try again.';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  // Loading state
  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-content-bg flex items-center justify-center">
        <span className="w-8 h-8 border-3 border-saffron/30 border-t-saffron rounded-full animate-spin" />
      </div>
    );
  }

  // Not authenticated
  if (!session) {
    return (
      <div className="min-h-screen bg-content-bg flex items-center justify-center px-6">
        <div className="absolute inset-0 pointer-events-none" style={{
          backgroundImage: 'linear-gradient(rgba(26,94,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(26,94,255,0.04) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }} />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative z-10 bg-white border border-border-light rounded-2xl p-10 max-w-md w-full text-center"
        >
          <div className="w-16 h-16 rounded-2xl bg-saffron/10 flex items-center justify-center mx-auto mb-6">
            <LogIn size={28} className="text-saffron" />
          </div>
          <h1 className="text-2xl font-heading font-bold text-text-primary mb-3">
            Sign In Required
          </h1>
          <p className="text-text-secondary text-sm mb-8 leading-relaxed">
            You need to be logged in to post a buying requirement. Create a free buyer account or sign in to continue.
          </p>
          <div className="space-y-3">
            <Link
              href="/register/buyer"
              className="block w-full bg-saffron hover:bg-saffron-light text-white py-3 rounded-xl font-semibold transition-colors text-center"
            >
              Register as a Buyer
            </Link>
            <Link
              href="/login"
              className="block w-full bg-gray-50 hover:bg-gray-100 border border-border-light text-text-primary py-3 rounded-xl font-semibold transition-colors text-center"
            >
              Sign In
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  // Success state
  if (success) {
    return (
      <div className="min-h-screen bg-content-bg flex items-center justify-center px-6">
        <div className="absolute inset-0 pointer-events-none" style={{
          backgroundImage: 'linear-gradient(rgba(26,94,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(26,94,255,0.04) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }} />

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative z-10 bg-white border border-border-light rounded-2xl p-10 max-w-md w-full text-center"
        >
          <div className="w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-6">
            <CheckCircle size={32} className="text-green-400" />
          </div>
          <h2 className="text-2xl font-heading font-bold text-text-primary mb-3">
            Requirement Posted!
          </h2>
          <p className="text-text-secondary text-sm leading-relaxed mb-8">
            Your requirement has been posted! Indian exporters matching your needs will be notified.
          </p>
          <div className="space-y-3">
            <Link
              href="/marketplace/buying-requirements"
              className="block w-full bg-saffron hover:bg-saffron-light text-white py-3 rounded-xl font-semibold transition-colors text-center"
            >
              View All Requirements
            </Link>
            <button
              onClick={() => {
                setSuccess(false);
                setFormData({
                  productName: '',
                  category: '',
                  quantity: '',
                  unit: '',
                  targetPrice: '',
                  currency: 'USD',
                  deliveryPort: '',
                  deadline: '',
                  description: '',
                  additionalSpecs: '',
                });
              }}
              className="block w-full bg-gray-50 hover:bg-gray-100 border border-border-light text-text-primary py-3 rounded-xl font-semibold transition-colors text-center"
            >
              Post Another Requirement
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  const inputClass =
    'w-full bg-white border border-border-light rounded-xl px-4 py-3 text-text-primary placeholder:text-text-secondary/50 focus:border-saffron/50 focus:outline-none transition-colors';
  const labelClass = 'text-text-primary text-sm font-medium block mb-1.5';
  const selectClass =
    'w-full bg-white border border-border-light rounded-xl px-4 py-3 text-text-primary focus:border-saffron/50 focus:outline-none transition-colors appearance-none cursor-pointer';

  return (
    <div className="min-h-screen bg-content-bg px-6 py-12">
      <div className="absolute inset-0 pointer-events-none" style={{
        backgroundImage: 'linear-gradient(rgba(26,94,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(26,94,255,0.04) 1px, transparent 1px)',
        backgroundSize: '48px 48px',
      }} />

      <div className="relative z-10 max-w-2xl mx-auto">
        <Link
          href="/marketplace"
          className="inline-flex items-center gap-2 text-text-secondary hover:text-teal text-sm mb-8 transition-colors"
        >
          <ArrowLeft size={16} /> Back to Marketplace
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white border border-border-light rounded-2xl p-8"
        >
          {/* Header */}
          <div className="flex items-start gap-4 mb-8">
            <div className="w-12 h-12 rounded-xl bg-saffron/10 flex items-center justify-center flex-shrink-0">
              <Send size={22} className="text-saffron" />
            </div>
            <div>
              <h1 className="text-2xl font-heading font-bold text-text-primary">
                Post a Buying Requirement
              </h1>
              <p className="text-text-secondary text-sm mt-1">
                Describe what you need and get quotes from verified Indian exporters.
              </p>
            </div>
          </div>

          {/* Info banner */}
          <div className="bg-gray-50 border border-border-light rounded-xl p-4 mb-8 flex items-start gap-3">
            <ShieldCheck size={18} className="text-green-400 mt-0.5 flex-shrink-0" />
            <p className="text-text-secondary text-xs leading-relaxed">
              Your requirement will be visible to verified Indian exporters. You will receive quotes directly from matching suppliers.
            </p>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 mb-6 text-red-400 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Product Name */}
            <div>
              <label className={labelClass}>Product Name *</label>
              <input
                name="productName"
                type="text"
                value={formData.productName}
                onChange={handleChange}
                className={inputClass}
                placeholder="e.g. Organic Basmati Rice, Cotton Bed Sheets"
                required
              />
            </div>

            {/* Category & Quantity row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Category *</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className={selectClass}
                  required
                >
                  <option value="" disabled>
                    Select category
                  </option>
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>Quantity *</label>
                <input
                  name="quantity"
                  type="number"
                  min="1"
                  value={formData.quantity}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="e.g. 5000"
                  required
                />
              </div>
            </div>

            {/* Unit & Target Price row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Unit *</label>
                <select
                  name="unit"
                  value={formData.unit}
                  onChange={handleChange}
                  className={selectClass}
                  required
                >
                  <option value="" disabled>
                    Select unit
                  </option>
                  {UNITS.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>
                  Target Price <span className="text-text-secondary font-normal">(optional)</span>
                </label>
                <div className="flex gap-2">
                  <select
                    name="currency"
                    value={formData.currency}
                    onChange={handleChange}
                    className="bg-white border border-border-light rounded-xl px-3 py-3 text-text-primary focus:border-saffron/50 focus:outline-none transition-colors appearance-none cursor-pointer w-24"
                  >
                    {CURRENCIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <input
                    name="targetPrice"
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.targetPrice}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="e.g. 2500"
                  />
                </div>
              </div>
            </div>

            {/* Delivery Port & Deadline row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>
                  Delivery Port <span className="text-text-secondary font-normal">(optional)</span>
                </label>
                <input
                  name="deliveryPort"
                  type="text"
                  value={formData.deliveryPort}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="e.g. Jebel Ali, UAE"
                />
              </div>
              <div>
                <label className={labelClass}>
                  Deadline <span className="text-text-secondary font-normal">(optional)</span>
                </label>
                <input
                  name="deadline"
                  type="date"
                  value={formData.deadline}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <label className={labelClass}>
                Description <span className="text-text-secondary font-normal">(optional)</span>
              </label>
              <textarea
                name="description"
                rows={4}
                value={formData.description}
                onChange={handleChange}
                className={inputClass + ' resize-none'}
                placeholder="Describe your requirements in detail - quality standards, packaging preferences, certifications needed, etc."
              />
            </div>

            {/* Additional Specifications */}
            <div>
              <label className={labelClass}>
                Additional Specifications <span className="text-text-secondary font-normal">(optional)</span>
              </label>
              <textarea
                name="additionalSpecs"
                rows={3}
                value={formData.additionalSpecs}
                onChange={handleChange}
                className={inputClass + ' resize-none'}
                placeholder="Any specific technical requirements, testing standards, or compliance needs"
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-saffron hover:bg-saffron-light text-white py-3.5 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all disabled:opacity-50 mt-2"
            >
              {loading ? (
                <span className="w-5 h-5 border-2 border-border-light border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <Send size={18} /> Post Requirement
                </>
              )}
            </button>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
