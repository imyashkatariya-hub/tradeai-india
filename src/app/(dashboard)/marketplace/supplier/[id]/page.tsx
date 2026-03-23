'use client';

import { use, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import {
  ArrowLeft, Star, Shield, CheckCircle, MapPin, Clock, TrendingUp,
  Package, Send, Building2, Globe, Award, MessageSquare, ChevronDown,
  ExternalLink, BadgeCheck, X, Loader2, AlertCircle, Users, BarChart3
} from 'lucide-react';

// ── Types ──

interface Supplier {
  id: string;
  name: string;
  email: string;
  company: string;
  phone?: string;
  user_type: string;
  country: string;
  company_website?: string;
  trust_score: number;
  is_verified: number;
  languages: string;
  profile_image?: string;
  city?: string;
  state?: string;
  export_categories: string;
  target_markets: string;
  years_in_business: number;
  total_trades: number;
  response_rate: number;
  avg_response_time: string;
  bio?: string;
  gst_verified: number;
  iec_verified: number;
  msme_registered: number;
  kyc_status: string;
  created_at: string;
  products: Product[];
  reviews: Review[];
  reviewStats: { avg_rating: number | null; total_reviews: number };
}

interface Product {
  id: string;
  seller_id: string;
  product_name: string;
  hs_code?: string;
  category?: string;
  min_order_qty: number;
  unit: string;
  price_min?: number;
  price_max?: number;
  currency: string;
  specifications: string;
  images: string;
  description?: string;
  origin_state?: string;
  certifications: string;
  is_active: number;
  views: number;
  inquiries_count: number;
  created_at: string;
}

interface Review {
  id: string;
  reviewer_id: string;
  reviewee_id: string;
  rating: number;
  comment?: string;
  trade_value?: number;
  currency: string;
  created_at: string;
  reviewer_name: string;
  reviewer_company?: string;
  reviewer_country?: string;
}

interface SimilarSupplier {
  id: string;
  name: string;
  company: string;
  trust_score: number;
  city?: string;
  state?: string;
  product_count: number;
  avg_rating: number | null;
  review_count: number;
  is_verified: number;
  export_categories: string;
}

// ── Helpers ──

function getCountryFlag(country: string): string {
  const flags: Record<string, string> = {
    'UAE': '\u{1F1E6}\u{1F1EA}',
    'China': '\u{1F1E8}\u{1F1F3}',
    'United Kingdom': '\u{1F1EC}\u{1F1E7}',
    'USA': '\u{1F1FA}\u{1F1F8}',
    'Germany': '\u{1F1E9}\u{1F1EA}',
    'Brazil': '\u{1F1E7}\u{1F1F7}',
    'France': '\u{1F1EB}\u{1F1F7}',
    'Japan': '\u{1F1EF}\u{1F1F5}',
    'Saudi Arabia': '\u{1F1F8}\u{1F1E6}',
    'India': '\u{1F1EE}\u{1F1F3}',
    'Turkey': '\u{1F1F9}\u{1F1F7}',
    'Australia': '\u{1F1E6}\u{1F1FA}',
    'Canada': '\u{1F1E8}\u{1F1E6}',
    'Singapore': '\u{1F1F8}\u{1F1EC}',
    'South Korea': '\u{1F1F0}\u{1F1F7}',
    'Netherlands': '\u{1F1F3}\u{1F1F1}',
    'Italy': '\u{1F1EE}\u{1F1F9}',
    'Spain': '\u{1F1EA}\u{1F1F8}',
    'Mexico': '\u{1F1F2}\u{1F1FD}',
    'Russia': '\u{1F1F7}\u{1F1FA}',
    'South Africa': '\u{1F1FF}\u{1F1E6}',
    'Indonesia': '\u{1F1EE}\u{1F1E9}',
    'Malaysia': '\u{1F1F2}\u{1F1FE}',
    'Thailand': '\u{1F1F9}\u{1F1ED}',
    'Vietnam': '\u{1F1FB}\u{1F1F3}',
    'Egypt': '\u{1F1EA}\u{1F1EC}',
    'Nigeria': '\u{1F1F3}\u{1F1EC}',
    'Kenya': '\u{1F1F0}\u{1F1EA}',
    'Bangladesh': '\u{1F1E7}\u{1F1E9}',
    'Sri Lanka': '\u{1F1F1}\u{1F1F0}',
    'Nepal': '\u{1F1F3}\u{1F1F5}',
    'Pakistan': '\u{1F1F5}\u{1F1F0}',
  };
  return flags[country] || '\u{1F30D}';
}

function getTrustBadge(score: number) {
  if (score >= 80) return { label: 'Trusted Exporter', color: 'text-yellow-400', bg: 'bg-yellow-400/10 border-yellow-400/20' };
  if (score >= 60) return { label: 'Verified Seller', color: 'text-gray-300', bg: 'bg-gray-300/10 border-gray-300/20' };
  if (score >= 40) return { label: 'Active Seller', color: 'text-orange-400', bg: 'bg-orange-400/10 border-orange-400/20' };
  return { label: '', color: '', bg: '' };
}

function parseJsonSafe<T>(json: string, fallback: T): T {
  try {
    return JSON.parse(json) as T;
  } catch {
    return fallback;
  }
}

function formatDate(dateStr: string): string {
  try {
    return new Date(dateStr).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });
  } catch {
    return dateStr;
  }
}

function formatMemberSince(dateStr: string): string {
  try {
    return new Date(dateStr).toLocaleDateString('en-IN', { year: 'numeric', month: 'long' });
  } catch {
    return dateStr;
  }
}

function renderStars(rating: number) {
  return (
    <span className="inline-flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map(i => (
        <Star
          key={i}
          size={14}
          className={i <= Math.round(rating) ? 'text-yellow-400 fill-yellow-400' : 'text-white/20'}
        />
      ))}
    </span>
  );
}

function formatPrice(min?: number, max?: number, currency: string = 'USD', unit: string = 'pieces') {
  if (!min && !max) return 'Price on request';
  const sym = currency === 'USD' ? '$' : currency === 'INR' ? '\u20B9' : currency === 'EUR' ? '\u20AC' : currency + ' ';
  if (min && max && min !== max) return `${sym}${min.toLocaleString()} - ${sym}${max.toLocaleString()} / ${unit}`;
  if (min) return `${sym}${min.toLocaleString()} / ${unit}`;
  if (max) return `${sym}${max.toLocaleString()} / ${unit}`;
  return 'Price on request';
}

// ── Loading Skeleton ──

function LoadingSkeleton() {
  return (
    <div className="min-h-screen bg-content-bg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back button skeleton */}
        <div className="skeleton h-8 w-32 mb-8 rounded-lg" />

        {/* Header skeleton */}
        <div className="bg-gray-50 border border-border-light rounded-2xl p-6 sm:p-8 mb-8">
          <div className="flex flex-col sm:flex-row gap-6">
            <div className="skeleton w-20 h-20 rounded-2xl flex-shrink-0" />
            <div className="flex-1 space-y-3">
              <div className="skeleton h-8 w-64 rounded-lg" />
              <div className="skeleton h-4 w-48 rounded-lg" />
              <div className="skeleton h-4 w-full max-w-xl rounded-lg" />
              <div className="flex gap-3">
                <div className="skeleton h-6 w-24 rounded-full" />
                <div className="skeleton h-6 w-24 rounded-full" />
                <div className="skeleton h-6 w-24 rounded-full" />
              </div>
            </div>
          </div>
        </div>

        {/* Content skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-gray-50 border border-border-light rounded-2xl p-6">
              <div className="skeleton h-6 w-40 mb-6 rounded-lg" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="skeleton h-48 rounded-xl" />
                ))}
              </div>
            </div>
          </div>
          <div className="space-y-6">
            <div className="skeleton h-64 rounded-2xl" />
            <div className="skeleton h-80 rounded-2xl" />
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Main Component ──

export default function SupplierProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);

  const [supplier, setSupplier] = useState<Supplier | null>(null);
  const [similarSuppliers, setSimilarSuppliers] = useState<SimilarSupplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showInquiryForm, setShowInquiryForm] = useState(false);
  const [inquiryForm, setInquiryForm] = useState({
    name: '', email: '', company: '', productId: '', quantity: '', message: '',
  });
  const [inquirySubmitting, setInquirySubmitting] = useState(false);
  const [inquirySuccess, setInquirySuccess] = useState(false);
  const [activeTab, setActiveTab] = useState<'products' | 'reviews' | 'trust'>('products');

  useEffect(() => {
    async function fetchSupplier() {
      try {
        setLoading(true);
        const res = await fetch(`/api/marketplace/suppliers?id=${id}`);
        if (!res.ok) {
          if (res.status === 404) {
            setError('Supplier not found');
          } else {
            setError('Failed to load supplier profile');
          }
          return;
        }
        const data = await res.json();
        setSupplier(data.supplier);

        // Fetch similar suppliers
        if (data.supplier) {
          const categories = parseJsonSafe<string[]>(data.supplier.export_categories, []);
          const mainCategory = categories[0] || '';
          if (mainCategory) {
            const simRes = await fetch(`/api/marketplace/suppliers?category=${encodeURIComponent(mainCategory)}&limit=5`);
            if (simRes.ok) {
              const simData = await simRes.json();
              setSimilarSuppliers(
                (simData.suppliers || []).filter((s: SimilarSupplier) => s.id !== id).slice(0, 4)
              );
            }
          }
        }
      } catch {
        setError('Failed to load supplier profile');
      } finally {
        setLoading(false);
      }
    }
    fetchSupplier();
  }, [id]);

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setInquirySubmitting(true);
    try {
      const res = await fetch('/api/marketplace/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sellerId: id,
          productId: inquiryForm.productId || undefined,
          subject: `Inquiry from ${inquiryForm.name || 'a buyer'}`,
          message: inquiryForm.message,
          quantityNeeded: inquiryForm.quantity ? Number(inquiryForm.quantity) : undefined,
        }),
      });
      if (res.ok) {
        setInquirySuccess(true);
        setInquiryForm({ name: '', email: '', company: '', productId: '', quantity: '', message: '' });
      }
    } catch {
      // Silently handle - user can retry
    } finally {
      setInquirySubmitting(false);
    }
  };

  if (loading) return <LoadingSkeleton />;

  if (error || !supplier) {
    return (
      <div className="min-h-screen bg-content-bg flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center max-w-md"
        >
          <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto mb-6">
            <AlertCircle size={32} className="text-red-400" />
          </div>
          <h1 className="font-heading font-bold text-2xl text-text-primary mb-3">
            {error === 'Supplier not found' ? 'Supplier Not Found' : 'Something Went Wrong'}
          </h1>
          <p className="text-text-secondary mb-8">
            {error === 'Supplier not found'
              ? 'This supplier profile does not exist or has been removed.'
              : 'We could not load this supplier profile. Please try again later.'}
          </p>
          <Link
            href="/marketplace"
            className="inline-flex items-center gap-2 bg-saffron hover:bg-saffron-light text-white px-6 py-3 rounded-xl font-semibold transition-all"
          >
            <ArrowLeft size={16} />
            Back to Marketplace
          </Link>
        </motion.div>
      </div>
    );
  }

  const categories = parseJsonSafe<string[]>(supplier.export_categories, []);
  const targetMarkets = parseJsonSafe<string[]>(supplier.target_markets, []);
  const trustBadge = getTrustBadge(supplier.trust_score);
  const avgRating = supplier.reviewStats?.avg_rating || 0;
  const totalReviews = supplier.reviewStats?.total_reviews || 0;

  // Trust score breakdown calculations
  const gstPoints = supplier.gst_verified ? 20 : 0;
  const iecPoints = supplier.iec_verified ? 20 : 0;
  let profileFields = 0;
  if (supplier.company) profileFields++;
  if (supplier.phone) profileFields++;
  if (supplier.bio) profileFields++;
  if (supplier.city) profileFields++;
  if (supplier.company_website) profileFields++;
  if (supplier.profile_image) profileFields++;
  const profilePoints = Math.min(15, Math.round((profileFields / 6) * 15));
  const reviewPoints = totalReviews > 0 && avgRating ? Math.min(25, Math.round((avgRating / 5) * 25)) : 0;
  const responsePoints = Math.min(10, Math.round((supplier.response_rate / 100) * 10));
  const yearsPoints = Math.min(10, supplier.years_in_business);

  return (
    <div className="min-h-screen bg-content-bg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back navigation */}
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="mb-6"
        >
          <Link
            href="/marketplace"
            className="inline-flex items-center gap-2 text-text-secondary hover:text-teal transition-colors text-sm"
          >
            <ArrowLeft size={16} />
            Back to Marketplace
          </Link>
        </motion.div>

        {/* ═══════════════════════════════════════════════════════════════ */}
        {/* 1. HEADER BANNER */}
        {/* ═══════════════════════════════════════════════════════════════ */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-gray-50 border border-border-light rounded-2xl p-6 sm:p-8 mb-8 relative overflow-hidden"
        >
          {/* Glow accent */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-saffron/5 rounded-full blur-3xl pointer-events-none" />

          <div className="relative flex flex-col sm:flex-row gap-6">
            {/* Avatar / Trust Score Circle */}
            <div className="flex-shrink-0 flex flex-col items-center gap-3">
              <div className="relative">
                {supplier.profile_image ? (
                  <img
                    src={supplier.profile_image}
                    alt={supplier.company || supplier.name}
                    className="w-20 h-20 rounded-2xl object-cover border-2 border-border-light"
                  />
                ) : (
                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-saffron/30 to-saffron/10 border-2 border-saffron/20 flex items-center justify-center">
                    <Building2 size={32} className="text-saffron" />
                  </div>
                )}
                {supplier.is_verified === 1 && (
                  <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-green-500 flex items-center justify-center border-2 border-navy">
                    <CheckCircle size={12} className="text-white" />
                  </div>
                )}
              </div>
              {/* Trust Score Circle */}
              <div className="w-16 h-16 rounded-full border-2 border-saffron/30 bg-saffron/5 flex flex-col items-center justify-center">
                <span className="text-saffron font-bold text-lg leading-none">{supplier.trust_score}</span>
                <span className="text-[9px] text-text-secondary leading-none mt-0.5">Trust</span>
              </div>
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-start gap-3 mb-2">
                <h1 className="font-heading font-bold text-2xl sm:text-3xl text-text-primary">
                  {supplier.company || supplier.name}
                </h1>
                {trustBadge.label && (
                  <span className={`badge text-xs border ${trustBadge.bg} ${trustBadge.color}`}>
                    <Award size={12} />
                    {trustBadge.label}
                  </span>
                )}
              </div>

              {supplier.name !== supplier.company && (
                <p className="text-text-secondary text-sm mb-2">{supplier.name}</p>
              )}

              {(supplier.city || supplier.state) && (
                <p className="text-text-secondary text-sm flex items-center gap-1.5 mb-3">
                  <MapPin size={14} />
                  {[supplier.city, supplier.state, supplier.country].filter(Boolean).join(', ')}
                </p>
              )}

              {supplier.bio && (
                <p className="text-text-secondary text-sm leading-relaxed mb-4 max-w-2xl">{supplier.bio}</p>
              )}

              {/* Verification Badges */}
              <div className="flex flex-wrap gap-2 mb-4">
                {supplier.gst_verified === 1 && (
                  <span className="badge badge-green text-xs">
                    <BadgeCheck size={12} /> GST Verified
                  </span>
                )}
                {supplier.iec_verified === 1 && (
                  <span className="badge badge-blue text-xs">
                    <BadgeCheck size={12} /> IEC Verified
                  </span>
                )}
                {supplier.msme_registered === 1 && (
                  <span className="badge badge-saffron text-xs">
                    <BadgeCheck size={12} /> MSME Registered
                  </span>
                )}
              </div>

              {/* Stats Row */}
              <div className="flex flex-wrap gap-4 text-sm">
                <div className="flex items-center gap-1.5 text-text-secondary">
                  <Clock size={14} className="text-saffron" />
                  <span>Member since {formatMemberSince(supplier.created_at)}</span>
                </div>
                <div className="flex items-center gap-1.5 text-text-secondary">
                  <TrendingUp size={14} className="text-green-light" />
                  <span>{supplier.response_rate}% Response Rate</span>
                </div>
                <div className="flex items-center gap-1.5 text-text-secondary">
                  <Clock size={14} className="text-blue-light" />
                  <span>{supplier.avg_response_time || '< 24 hours'}</span>
                </div>
                <div className="flex items-center gap-1.5 text-text-secondary">
                  <Package size={14} className="text-gold" />
                  <span>{supplier.total_trades} Trades</span>
                </div>
                {supplier.years_in_business > 0 && (
                  <div className="flex items-center gap-1.5 text-text-secondary">
                    <Building2 size={14} className="text-saffron-light" />
                    <span>{supplier.years_in_business}+ years</span>
                  </div>
                )}
                {totalReviews > 0 && (
                  <div className="flex items-center gap-1.5 text-text-secondary">
                    {renderStars(avgRating)}
                    <span>{avgRating.toFixed(1)} ({totalReviews})</span>
                  </div>
                )}
              </div>

              {/* Categories */}
              {categories.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-4">
                  {categories.map((cat, i) => (
                    <span key={i} className="text-xs px-2.5 py-1 rounded-full bg-gray-50 text-text-secondary border border-border-light">
                      {cat}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Send Inquiry Button (Desktop) */}
            <div className="hidden lg:flex flex-col gap-3 flex-shrink-0">
              <button
                onClick={() => setShowInquiryForm(true)}
                className="bg-saffron hover:bg-saffron-light text-white px-6 py-3 rounded-xl font-semibold transition-all flex items-center gap-2 btn-glow"
              >
                <Send size={16} />
                Send Inquiry
              </button>
              {supplier.company_website && (
                <a
                  href={supplier.company_website.startsWith('http') ? supplier.company_website : `https://${supplier.company_website}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-text-secondary hover:text-teal flex items-center gap-1.5 justify-center transition-colors"
                >
                  <ExternalLink size={12} />
                  Visit Website
                </a>
              )}
            </div>
          </div>
        </motion.div>

        {/* Mobile Send Inquiry Button */}
        <div className="lg:hidden mb-6">
          <button
            onClick={() => setShowInquiryForm(true)}
            className="w-full bg-saffron hover:bg-saffron-light text-white py-3 rounded-xl font-semibold transition-all flex items-center gap-2 justify-center btn-glow"
          >
            <Send size={16} />
            Send Inquiry to {supplier.company || supplier.name}
          </button>
        </div>

        {/* ═══════════════════════════════════════════════════════════════ */}
        {/* TAB NAVIGATION */}
        {/* ═══════════════════════════════════════════════════════════════ */}
        <div className="flex gap-1 mb-8 bg-gray-50 border border-border-light rounded-xl p-1 w-fit">
          {([
            { key: 'products' as const, label: 'Products', icon: Package, count: supplier.products?.length || 0 },
            { key: 'reviews' as const, label: 'Reviews', icon: Star, count: totalReviews },
            { key: 'trust' as const, label: 'Trust Score', icon: Shield, count: null },
          ]).map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${
                activeTab === tab.key
                  ? 'bg-saffron/10 text-saffron border border-saffron/20'
                  : 'text-text-secondary hover:text-teal hover:bg-gray-50'
              }`}
            >
              <tab.icon size={14} />
              {tab.label}
              {tab.count !== null && (
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                  activeTab === tab.key ? 'bg-saffron/20 text-saffron' : 'bg-gray-50 text-text-secondary'
                }`}>
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* ═══════════════════════════════════════════════════════════════ */}
        {/* MAIN CONTENT */}
        {/* ═══════════════════════════════════════════════════════════════ */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column (2/3) */}
          <div className="lg:col-span-2 space-y-8">

            {/* ─── Products Tab ─── */}
            {activeTab === 'products' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <h2 className="font-heading font-bold text-xl text-text-primary mb-6 flex items-center gap-2">
                  <Package size={20} className="text-saffron" />
                  Products ({supplier.products?.length || 0})
                </h2>

                {(!supplier.products || supplier.products.length === 0) ? (
                  <div className="bg-gray-50 border border-border-light rounded-2xl p-12 text-center">
                    <Package size={40} className="text-text-secondary/30 mx-auto mb-3" />
                    <p className="text-text-secondary text-sm">No products listed yet</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {supplier.products.map((product, idx) => {
                      const certs = parseJsonSafe<string[]>(product.certifications, []);
                      return (
                        <motion.div
                          key={product.id}
                          initial={{ opacity: 0, y: 15 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.05, duration: 0.3 }}
                          className="bg-gray-50 border border-border-light rounded-xl p-5 hover:bg-gray-50 hover:border-border-light transition-all group"
                        >
                          <div className="flex items-start justify-between mb-3">
                            <h3 className="font-heading font-semibold text-text-primary text-sm leading-tight flex-1 pr-2">
                              {product.product_name}
                            </h3>
                            {product.category && (
                              <span className="text-[10px] px-2 py-0.5 rounded-full bg-saffron/10 text-saffron border border-saffron/20 flex-shrink-0">
                                {product.category}
                              </span>
                            )}
                          </div>

                          {product.hs_code && (
                            <p className="text-[11px] text-text-secondary mb-2 font-mono">
                              HS: {product.hs_code}
                            </p>
                          )}

                          <p className="text-saffron font-semibold text-sm mb-2">
                            {formatPrice(product.price_min, product.price_max, product.currency, product.unit)}
                          </p>

                          <p className="text-xs text-text-secondary mb-3">
                            MOQ: {product.min_order_qty.toLocaleString()} {product.unit}
                          </p>

                          {product.description && (
                            <p className="text-xs text-text-secondary/70 line-clamp-2 mb-3">{product.description}</p>
                          )}

                          {certs.length > 0 && (
                            <div className="flex flex-wrap gap-1 mb-3">
                              {certs.map((cert, ci) => (
                                <span key={ci} className="text-[10px] px-1.5 py-0.5 rounded bg-green-brand/10 text-green-light border border-green-light/20">
                                  {cert}
                                </span>
                              ))}
                            </div>
                          )}

                          <button
                            onClick={() => {
                              setInquiryForm(f => ({ ...f, productId: product.id }));
                              setShowInquiryForm(true);
                            }}
                            className="w-full text-xs bg-saffron/10 text-saffron py-2 rounded-lg hover:bg-saffron/20 transition-colors font-medium flex items-center gap-1.5 justify-center group-hover:bg-saffron group-hover:text-white"
                          >
                            <MessageSquare size={12} />
                            Get Quote
                          </button>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </motion.div>
            )}

            {/* ─── Reviews Tab ─── */}
            {activeTab === 'reviews' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <h2 className="font-heading font-bold text-xl text-text-primary mb-6 flex items-center gap-2">
                  <Star size={20} className="text-yellow-400" />
                  Reviews ({totalReviews})
                </h2>

                {/* Rating Summary */}
                {totalReviews > 0 && (
                  <div className="bg-gray-50 border border-border-light rounded-2xl p-6 mb-6">
                    <div className="flex items-center gap-6">
                      <div className="text-center">
                        <p className="font-heading font-bold text-4xl text-text-primary">{avgRating.toFixed(1)}</p>
                        <div className="mt-1">{renderStars(avgRating)}</div>
                        <p className="text-xs text-text-secondary mt-1">{totalReviews} review{totalReviews !== 1 ? 's' : ''}</p>
                      </div>
                      <div className="flex-1 space-y-1.5">
                        {[5, 4, 3, 2, 1].map(star => {
                          const count = supplier.reviews?.filter(r => r.rating === star).length || 0;
                          const pct = totalReviews > 0 ? (count / totalReviews) * 100 : 0;
                          return (
                            <div key={star} className="flex items-center gap-2 text-xs">
                              <span className="text-text-secondary w-3">{star}</span>
                              <Star size={10} className="text-yellow-400 fill-yellow-400" />
                              <div className="flex-1 h-2 bg-gray-50 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-yellow-400/60 rounded-full transition-all"
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                              <span className="text-text-secondary w-6 text-right">{count}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* Individual Reviews */}
                {(!supplier.reviews || supplier.reviews.length === 0) ? (
                  <div className="bg-gray-50 border border-border-light rounded-2xl p-12 text-center">
                    <Star size={40} className="text-text-secondary/30 mx-auto mb-3" />
                    <p className="text-text-secondary text-sm">No reviews yet</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {supplier.reviews.map((review, idx) => (
                      <motion.div
                        key={review.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05, duration: 0.3 }}
                        className="bg-gray-50 border border-border-light rounded-xl p-5"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <p className="text-text-primary text-sm font-medium">{review.reviewer_name}</p>
                            <div className="flex items-center gap-2 text-xs text-text-secondary mt-0.5">
                              {review.reviewer_company && <span>{review.reviewer_company}</span>}
                              {review.reviewer_country && (
                                <span className="flex items-center gap-1">
                                  {getCountryFlag(review.reviewer_country)} {review.reviewer_country}
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="text-right">
                            <div>{renderStars(review.rating)}</div>
                            <p className="text-[10px] text-text-secondary mt-1">{formatDate(review.created_at)}</p>
                          </div>
                        </div>
                        {review.comment && (
                          <p className="text-text-secondary text-sm leading-relaxed">{review.comment}</p>
                        )}
                        {review.trade_value && review.trade_value > 0 && (
                          <p className="text-[11px] text-text-secondary/60 mt-2 flex items-center gap-1">
                            <TrendingUp size={10} />
                            Trade value: ${review.trade_value.toLocaleString()} {review.currency}
                          </p>
                        )}
                      </motion.div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {/* ─── Trust Score Tab ─── */}
            {activeTab === 'trust' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <h2 className="font-heading font-bold text-xl text-text-primary mb-6 flex items-center gap-2">
                  <Shield size={20} className="text-saffron" />
                  Trust Score Breakdown
                </h2>

                <div className="bg-gray-50 border border-border-light rounded-2xl p-6">
                  {/* Overall Score */}
                  <div className="flex items-center gap-4 mb-8 pb-6 border-b border-border-light">
                    <div className="w-20 h-20 rounded-full border-3 border-saffron/40 bg-saffron/10 flex flex-col items-center justify-center">
                      <span className="text-saffron font-bold text-2xl leading-none">{supplier.trust_score}</span>
                      <span className="text-[10px] text-text-secondary mt-0.5">/100</span>
                    </div>
                    <div>
                      <p className="font-heading font-bold text-text-primary text-lg">
                        {supplier.trust_score >= 80 ? 'Excellent' : supplier.trust_score >= 60 ? 'Good' : supplier.trust_score >= 40 ? 'Fair' : 'Building'}
                      </p>
                      <p className="text-text-secondary text-sm">Overall trust score based on 6 criteria</p>
                    </div>
                  </div>

                  {/* Score Breakdown */}
                  <div className="space-y-5">
                    {[
                      { label: 'GST Verified', points: gstPoints, max: 20, verified: supplier.gst_verified === 1, icon: CheckCircle },
                      { label: 'IEC Verified', points: iecPoints, max: 20, verified: supplier.iec_verified === 1, icon: CheckCircle },
                      { label: 'Profile Complete', points: profilePoints, max: 15, verified: null, icon: Users },
                      { label: 'Reviews', points: reviewPoints, max: 25, verified: null, icon: Star },
                      { label: 'Response Rate', points: responsePoints, max: 10, verified: null, icon: Clock },
                      { label: 'Years in Business', points: yearsPoints, max: 10, verified: null, icon: Building2 },
                    ].map((item, idx) => (
                      <div key={idx}>
                        <div className="flex items-center justify-between mb-1.5">
                          <div className="flex items-center gap-2">
                            <item.icon size={14} className={item.verified === true ? 'text-green-light' : item.verified === false ? 'text-text-secondary/40' : 'text-text-secondary'} />
                            <span className="text-sm text-text-primary">{item.label}</span>
                            {item.verified === true && (
                              <span className="text-[10px] text-green-light">Verified</span>
                            )}
                            {item.verified === false && (
                              <span className="text-[10px] text-text-secondary/50">Not verified</span>
                            )}
                          </div>
                          <span className="text-sm font-medium text-saffron">+{item.points}/{item.max} pts</span>
                        </div>
                        <div className="h-2 bg-gray-50 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${(item.points / item.max) * 100}%` }}
                            transition={{ duration: 0.8, delay: idx * 0.1, ease: [0.22, 0.61, 0.36, 1] }}
                            className={`h-full rounded-full ${
                              item.points === item.max ? 'bg-green-light' : item.points > 0 ? 'bg-saffron' : 'bg-white/10'
                            }`}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* ═══════════════════════════════════════════════════════════════ */}
            {/* 5. EXPORT MAP — Export Destinations */}
            {/* ═══════════════════════════════════════════════════════════════ */}
            {targetMarkets.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.4 }}
              >
                <h2 className="font-heading font-bold text-xl text-text-primary mb-4 flex items-center gap-2">
                  <Globe size={20} className="text-blue-light" />
                  Export Destinations
                </h2>
                <div className="bg-gray-50 border border-border-light rounded-2xl p-6">
                  <div className="flex flex-wrap gap-2">
                    {targetMarkets.map((market, idx) => (
                      <motion.span
                        key={idx}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: idx * 0.03, duration: 0.2 }}
                        className="inline-flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg bg-gray-50 border border-border-light text-text-secondary hover:bg-gray-100 transition-colors"
                      >
                        <span className="text-base">{getCountryFlag(market)}</span>
                        {market}
                      </motion.span>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* ═══════════════════════════════════════════════════════════════ */}
            {/* 6. SIMILAR SUPPLIERS */}
            {/* ═══════════════════════════════════════════════════════════════ */}
            {similarSuppliers.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.4 }}
              >
                <h2 className="font-heading font-bold text-xl text-text-primary mb-4 flex items-center gap-2">
                  <Users size={20} className="text-saffron" />
                  Similar Suppliers
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {similarSuppliers.map((sim, idx) => (
                    <Link
                      key={sim.id}
                      href={`/marketplace/supplier/${sim.id}`}
                      className="block"
                    >
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05, duration: 0.3 }}
                        className="bg-gray-50 border border-border-light rounded-xl p-4 hover:bg-gray-100 hover:border-border-light transition-all"
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h3 className="font-heading font-semibold text-text-primary text-sm">
                              {sim.company || sim.name}
                            </h3>
                            {(sim.city || sim.state) && (
                              <p className="text-xs text-text-secondary flex items-center gap-1 mt-0.5">
                                <MapPin size={10} />
                                {[sim.city, sim.state].filter(Boolean).join(', ')}
                              </p>
                            )}
                          </div>
                          <div className="w-10 h-10 rounded-full border border-saffron/20 bg-saffron/5 flex flex-col items-center justify-center flex-shrink-0">
                            <span className="text-saffron font-bold text-xs leading-none">{sim.trust_score}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 text-[11px] text-text-secondary">
                          {sim.product_count > 0 && (
                            <span>{sim.product_count} products</span>
                          )}
                          {sim.avg_rating && (
                            <span className="flex items-center gap-0.5">
                              <Star size={10} className="text-yellow-400 fill-yellow-400" />
                              {Number(sim.avg_rating).toFixed(1)} ({sim.review_count})
                            </span>
                          )}
                          {sim.is_verified === 1 && (
                            <span className="text-green-light flex items-center gap-0.5">
                              <CheckCircle size={10} /> Verified
                            </span>
                          )}
                        </div>
                      </motion.div>
                    </Link>
                  ))}
                </div>
              </motion.div>
            )}
          </div>

          {/* ═══════════════════════════════════════════════════════════════ */}
          {/* Right Sidebar */}
          {/* ═══════════════════════════════════════════════════════════════ */}
          <div className="space-y-6">
            {/* Quick Stats Card */}
            <div className="bg-gray-50 border border-border-light rounded-2xl p-5 sticky top-6">
              <h3 className="font-heading font-bold text-sm text-text-primary mb-4 flex items-center gap-2">
                <BarChart3 size={16} className="text-saffron" />
                Quick Stats
              </h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-text-secondary">Trust Score</span>
                  <span className="text-sm font-semibold text-saffron">{supplier.trust_score}/100</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-text-secondary">Products Listed</span>
                  <span className="text-sm font-semibold text-text-primary">{supplier.products?.length || 0}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-text-secondary">Total Trades</span>
                  <span className="text-sm font-semibold text-text-primary">{supplier.total_trades}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-text-secondary">Response Rate</span>
                  <span className="text-sm font-semibold text-green-light">{supplier.response_rate}%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-text-secondary">Avg Response</span>
                  <span className="text-sm font-semibold text-text-primary">{supplier.avg_response_time || 'N/A'}</span>
                </div>
                {totalReviews > 0 && (
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-text-secondary">Rating</span>
                    <span className="text-sm font-semibold text-yellow-400 flex items-center gap-1">
                      <Star size={12} className="fill-yellow-400" />
                      {avgRating.toFixed(1)}
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-xs text-text-secondary">Years Active</span>
                  <span className="text-sm font-semibold text-text-primary">{supplier.years_in_business || '<1'} yrs</span>
                </div>
              </div>

              {/* Desktop Inquiry Button in sidebar */}
              <button
                onClick={() => setShowInquiryForm(true)}
                className="w-full mt-5 bg-saffron hover:bg-saffron-light text-white py-2.5 rounded-xl font-semibold text-sm transition-all flex items-center gap-2 justify-center btn-glow"
              >
                <Send size={14} />
                Send Inquiry
              </button>

              {supplier.company_website && (
                <a
                  href={supplier.company_website.startsWith('http') ? supplier.company_website : `https://${supplier.company_website}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full mt-2 text-xs text-text-secondary hover:text-teal flex items-center gap-1.5 justify-center transition-colors py-2"
                >
                  <ExternalLink size={12} />
                  Visit Company Website
                </a>
              )}
            </div>

            {/* Languages */}
            {supplier.languages && (
              <div className="bg-gray-50 border border-border-light rounded-2xl p-5">
                <h3 className="font-heading font-bold text-sm text-text-primary mb-3">Languages</h3>
                <div className="flex flex-wrap gap-1.5">
                  {parseJsonSafe<string[]>(supplier.languages, ['English']).map((lang, i) => (
                    <span key={i} className="text-xs px-2.5 py-1 rounded-full bg-gray-50 text-text-secondary border border-border-light">
                      {lang}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ═══════════════════════════════════════════════════════════════ */}
        {/* 7. INQUIRY FORM MODAL */}
        {/* ═══════════════════════════════════════════════════════════════ */}
        <AnimatePresence>
          {showInquiryForm && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-black/60"
                onClick={() => { setShowInquiryForm(false); setInquirySuccess(false); }}
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                transition={{ duration: 0.3, ease: [0.22, 0.61, 0.36, 1] }}
                className="relative bg-white border border-border-light rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-xl"
              >
                <div className="flex items-center justify-between mb-6">
                  <h2 className="font-heading font-bold text-xl text-text-primary">
                    Send Inquiry to {supplier.company || supplier.name}
                  </h2>
                  <button
                    onClick={() => { setShowInquiryForm(false); setInquirySuccess(false); }}
                    className="text-text-secondary hover:text-teal transition-colors"
                  >
                    <X size={20} />
                  </button>
                </div>

                {inquirySuccess ? (
                  <div className="text-center py-8">
                    <div className="w-16 h-16 rounded-full bg-green-brand/20 flex items-center justify-center mx-auto mb-4">
                      <CheckCircle size={32} className="text-green-light" />
                    </div>
                    <h3 className="font-heading font-bold text-lg text-text-primary mb-2">Inquiry Sent!</h3>
                    <p className="text-text-secondary text-sm mb-6">
                      Your inquiry has been sent to {supplier.company || supplier.name}. They typically respond within {supplier.avg_response_time || '24 hours'}.
                    </p>
                    <button
                      onClick={() => { setShowInquiryForm(false); setInquirySuccess(false); }}
                      className="bg-saffron hover:bg-saffron-light text-white px-6 py-2.5 rounded-xl font-semibold text-sm transition-all"
                    >
                      Close
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleInquirySubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-text-primary text-sm font-medium block mb-1.5">Your Name</label>
                        <input
                          value={inquiryForm.name}
                          onChange={e => setInquiryForm(f => ({ ...f, name: e.target.value }))}
                          className="w-full bg-gray-50 border border-border-light rounded-xl px-4 py-2.5 text-text-primary placeholder:text-text-secondary/50 focus:outline-none focus:border-saffron/50 text-sm"
                          placeholder="Your full name"
                          required
                        />
                      </div>
                      <div>
                        <label className="text-text-primary text-sm font-medium block mb-1.5">Email</label>
                        <input
                          type="email"
                          value={inquiryForm.email}
                          onChange={e => setInquiryForm(f => ({ ...f, email: e.target.value }))}
                          className="w-full bg-gray-50 border border-border-light rounded-xl px-4 py-2.5 text-text-primary placeholder:text-text-secondary/50 focus:outline-none focus:border-saffron/50 text-sm"
                          placeholder="you@company.com"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-text-primary text-sm font-medium block mb-1.5">Company</label>
                      <input
                        value={inquiryForm.company}
                        onChange={e => setInquiryForm(f => ({ ...f, company: e.target.value }))}
                        className="w-full bg-gray-50 border border-border-light rounded-xl px-4 py-2.5 text-text-primary placeholder:text-text-secondary/50 focus:outline-none focus:border-saffron/50 text-sm"
                        placeholder="Your company name"
                      />
                    </div>

                    {supplier.products && supplier.products.length > 0 && (
                      <div>
                        <label className="text-text-primary text-sm font-medium block mb-1.5">Product Interested In</label>
                        <div className="relative">
                          <select
                            value={inquiryForm.productId}
                            onChange={e => setInquiryForm(f => ({ ...f, productId: e.target.value }))}
                            className="w-full bg-gray-50 border border-border-light rounded-xl px-4 py-2.5 text-text-primary focus:outline-none focus:border-saffron/50 text-sm appearance-none"
                          >
                            <option value="">Select a product (optional)</option>
                            {supplier.products.map(p => (
                              <option key={p.id} value={p.id}>{p.product_name}</option>
                            ))}
                          </select>
                          <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary pointer-events-none" />
                        </div>
                      </div>
                    )}

                    <div>
                      <label className="text-text-primary text-sm font-medium block mb-1.5">Quantity Required</label>
                      <input
                        value={inquiryForm.quantity}
                        onChange={e => setInquiryForm(f => ({ ...f, quantity: e.target.value }))}
                        className="w-full bg-gray-50 border border-border-light rounded-xl px-4 py-2.5 text-text-primary placeholder:text-text-secondary/50 focus:outline-none focus:border-saffron/50 text-sm"
                        placeholder="e.g., 500 MT"
                      />
                    </div>

                    <div>
                      <label className="text-text-primary text-sm font-medium block mb-1.5">Message</label>
                      <textarea
                        value={inquiryForm.message}
                        onChange={e => setInquiryForm(f => ({ ...f, message: e.target.value }))}
                        className="w-full bg-gray-50 border border-border-light rounded-xl px-4 py-3 text-text-primary placeholder:text-text-secondary/50 focus:outline-none focus:border-saffron/50 text-sm min-h-[100px] resize-none"
                        placeholder="Describe your requirements, specifications, delivery timeline..."
                        required
                      />
                    </div>

                    <p className="text-[11px] text-text-secondary/60">
                      Not logged in? <Link href="/login" className="text-saffron hover:text-saffron-light underline">Login</Link> or <Link href="/register" className="text-saffron hover:text-saffron-light underline">Register as Buyer</Link> to send inquiries and track responses.
                    </p>

                    <button
                      type="submit"
                      disabled={inquirySubmitting}
                      className="w-full bg-saffron hover:bg-saffron-light disabled:opacity-50 text-white py-3 rounded-xl font-semibold transition-all flex items-center justify-center gap-2"
                    >
                      {inquirySubmitting ? (
                        <>
                          <Loader2 size={16} className="animate-spin" />
                          Sending...
                        </>
                      ) : (
                        <>
                          <Send size={16} />
                          Send Inquiry
                        </>
                      )}
                    </button>
                  </form>
                )}
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
