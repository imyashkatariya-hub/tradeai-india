'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Ship,
  Calendar,
  Users,
  ChevronRight,
  Filter,
  PackageOpen,
  ArrowRight,
  Megaphone,
} from 'lucide-react';
import PublicPageLayout from '@/components/PublicPageLayout';
import { FadeIn, StaggerContainer, StaggerItem, Skeleton } from '@/components/motion';

// ── Types ───────────────────────────────────────────────────────────────────

interface BuyingRequirement {
  id: string;
  productName: string;
  description: string;
  category: string;
  quantity: string;
  unit: string;
  targetPrice: number;
  currency: string;
  buyerCountry: string;
  deliveryPort: string;
  deadline: string | null;
  responsesCount: number;
}

// ── Helpers ─────────────────────────────────────────────────────────────────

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
    'Netherlands': '\u{1F1F3}\u{1F1F1}',
    'Italy': '\u{1F1EE}\u{1F1F9}',
    'Spain': '\u{1F1EA}\u{1F1F8}',
    'Malaysia': '\u{1F1F2}\u{1F1FE}',
    'Singapore': '\u{1F1F8}\u{1F1EC}',
    'South Korea': '\u{1F1F0}\u{1F1F7}',
    'Indonesia': '\u{1F1EE}\u{1F1E9}',
  };
  return flags[country] || '\u{1F30D}';
}

function daysLeft(deadline: string): number {
  const diff = new Date(deadline).getTime() - Date.now();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

const CATEGORIES = [
  'All Categories',
  'Spices & Herbs',
  'Textiles & Fabrics',
  'Gems & Jewellery',
  'Chemicals',
  'Agricultural Products',
  'Engineering Goods',
  'Pharmaceuticals',
  'Leather & Footwear',
  'Handicrafts',
  'IT & Electronics',
];

// ── Skeleton loader ─────────────────────────────────────────────────────────

function RequirementCardSkeleton() {
  return (
    <div className="bg-gray-50 border border-border-light rounded-2xl p-6 space-y-4">
      <div className="flex flex-col md:flex-row gap-6">
        <div className="flex-1 space-y-3">
          <Skeleton className="h-6 w-2/3" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-4/5" />
          <div className="flex gap-2 pt-1">
            <Skeleton className="h-6 w-24 rounded-full" />
            <Skeleton className="h-6 w-20 rounded-full" />
            <Skeleton className="h-6 w-28 rounded-full" />
          </div>
        </div>
        <div className="md:w-56 space-y-3">
          <Skeleton className="h-4 w-36" />
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-4 w-40" />
        </div>
      </div>
      <div className="flex gap-3 pt-2">
        <Skeleton className="h-10 w-40 rounded-xl" />
        <Skeleton className="h-10 w-28 rounded-xl" />
      </div>
    </div>
  );
}

// ── Requirement card ────────────────────────────────────────────────────────

function RequirementCard({ req }: { req: BuyingRequirement }) {
  const remaining = req.deadline ? daysLeft(req.deadline) : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gray-50 border border-border-light rounded-2xl p-6 hover:border-saffron/30 transition-colors"
    >
      <div className="flex flex-col md:flex-row gap-6">
        {/* Left */}
        <div className="flex-1 min-w-0">
          <h3 className="font-heading text-lg md:text-xl font-bold text-text-primary truncate">
            {req.productName}
          </h3>
          <p className="text-text-secondary text-sm mt-1 line-clamp-2">{req.description}</p>

          <div className="flex flex-wrap gap-2 mt-3">
            <span className="inline-flex items-center gap-1 text-xs font-medium px-3 py-1 rounded-full bg-saffron/10 border border-saffron/20 text-saffron">
              {req.category}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-medium px-3 py-1 rounded-full bg-gray-50 border border-border-light text-text-primary">
              {req.quantity} {req.unit}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-medium px-3 py-1 rounded-full bg-gray-50 border border-border-light text-text-primary">
              {req.currency} {req.targetPrice.toLocaleString()}
            </span>
          </div>
        </div>

        {/* Right */}
        <div className="md:w-56 shrink-0 space-y-2 text-sm">
          <div className="flex items-center gap-2 text-text-primary">
            <span className="text-base leading-none">{getCountryFlag(req.buyerCountry)}</span>
            <span>{req.buyerCountry}</span>
          </div>
          <div className="flex items-center gap-2 text-text-secondary">
            <Ship size={14} className="shrink-0" />
            <span className="truncate">{req.deliveryPort}</span>
          </div>
          {req.deadline && (
            <div className="flex items-center gap-2 text-text-secondary">
              <Calendar size={14} className="shrink-0" />
              <span>
                {remaining !== null && remaining > 0
                  ? `${remaining} day${remaining !== 1 ? 's' : ''} left`
                  : 'Deadline passed'}
              </span>
            </div>
          )}
          <div className="flex items-center gap-2 text-text-secondary">
            <Users size={14} className="shrink-0" />
            <span>
              {req.responsesCount} supplier{req.responsesCount !== 1 ? 's' : ''} responded
            </span>
          </div>
        </div>
      </div>

      {/* Bottom buttons */}
      <div className="flex flex-wrap gap-3 mt-5 pt-4 border-t border-border-light">
        <Link
          href={`/register/exporter?ref=requirement-${req.id}`}
          className="inline-flex items-center gap-2 bg-saffron hover:bg-saffron-light text-white font-bold text-sm px-5 py-2.5 rounded-xl transition-colors"
        >
          I Can Supply This
          <ArrowRight size={16} />
        </Link>
        <Link
          href={`/marketplace/buying-requirements/${req.id}`}
          className="inline-flex items-center gap-2 bg-gray-50 hover:bg-gray-100 border border-border-light text-text-primary text-sm px-5 py-2.5 rounded-xl transition-colors"
        >
          View Details
        </Link>
      </div>
    </motion.div>
  );
}

// ── Page ─────────────────────────────────────────────────────────────────────

export default function BuyingRequirementsPage() {
  const [requirements, setRequirements] = useState<BuyingRequirement[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All Categories');

  const fetchRequirements = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (category !== 'All Categories') params.set('category', category);

      const res = await fetch(`/api/marketplace/requirements?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        const raw = data.requirements ?? data ?? [];
        const mapped: BuyingRequirement[] = (Array.isArray(raw) ? raw : []).map((r: Record<string, unknown>) => ({
          id: String(r.id || ''),
          productName: (r.product_name as string) || (r.productName as string) || '',
          description: (r.description as string) || '',
          category: (r.category as string) || '',
          quantity: String(r.quantity || '0'),
          unit: (r.unit as string) || 'pieces',
          targetPrice: Number(r.target_price ?? r.targetPrice ?? 0),
          currency: (r.currency as string) || 'USD',
          buyerCountry: (r.buyer_country as string) || (r.buyerCountry as string) || '',
          deliveryPort: (r.delivery_port as string) || (r.deliveryPort as string) || '',
          deadline: (r.deadline as string) || null,
          responsesCount: Number(r.responses_count ?? r.responsesCount ?? 0),
        }));
        setRequirements(mapped);
      } else {
        setRequirements([]);
      }
    } catch {
      setRequirements([]);
    } finally {
      setLoading(false);
    }
  }, [search, category]);

  useEffect(() => {
    fetchRequirements();
  }, [fetchRequirements]);

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    fetchRequirements();
  };

  return (
    <PublicPageLayout
      title="Global Buying Requirements"
      subtitle="International buyers are looking for Indian products. Can you supply?"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 pb-20">
        {/* Breadcrumb */}
        <FadeIn>
          <nav className="flex items-center gap-1.5 text-sm text-text-secondary mb-8">
            <Link href="/marketplace" className="hover:text-saffron transition-colors">
              Marketplace
            </Link>
            <ChevronRight size={14} />
            <span className="text-text-primary">Buying Requirements</span>
          </nav>
        </FadeIn>

        {/* Header row with post button */}
        <FadeIn>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
            <div>
              <h1 className="font-heading text-2xl md:text-3xl font-extrabold text-text-primary">
                Global Buying Requirements
              </h1>
              <p className="text-text-secondary text-sm mt-1">
                International buyers are looking for Indian products. Can you supply?
              </p>
            </div>
            <Link
              href="/marketplace/post-requirement"
              className="inline-flex items-center gap-2 bg-saffron hover:bg-saffron-light text-white font-bold text-sm px-5 py-3 rounded-xl transition-colors shrink-0"
            >
              <Megaphone size={16} />
              Post Your Requirement
            </Link>
          </div>
        </FadeIn>

        {/* Filter bar */}
        <FadeIn>
          <form
            onSubmit={handleApply}
            className="flex flex-col sm:flex-row gap-3 mb-10"
          >
            <div className="relative flex-1">
              <Search
                size={16}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary"
              />
              <input
                type="text"
                placeholder="Search products, keywords..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-white border border-border-light rounded-xl pl-10 pr-4 py-3 text-text-primary placeholder:text-text-secondary/50 text-sm focus:outline-none focus:border-saffron/50 transition-colors"
              />
            </div>
            <div className="relative">
              <Filter
                size={14}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary pointer-events-none"
              />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="appearance-none bg-white border border-border-light rounded-xl pl-10 pr-10 py-3 text-text-primary text-sm focus:outline-none focus:border-saffron/50 transition-colors cursor-pointer"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <ChevronRight
                size={14}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-text-secondary rotate-90 pointer-events-none"
              />
            </div>
            <button
              type="submit"
              className="bg-saffron hover:bg-saffron-light text-white font-bold text-sm px-6 py-3 rounded-xl transition-colors"
            >
              Apply
            </button>
          </form>
        </FadeIn>

        {/* Requirements list */}
        <div className="space-y-4">
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div
                key="skeletons"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-4"
              >
                {Array.from({ length: 4 }).map((_, i) => (
                  <RequirementCardSkeleton key={i} />
                ))}
              </motion.div>
            ) : requirements.length > 0 ? (
              <StaggerContainer key="list" className="space-y-4" staggerDelay={0.06}>
                {requirements.map((req) => (
                  <StaggerItem key={req.id}>
                    <RequirementCard req={req} />
                  </StaggerItem>
                ))}
              </StaggerContainer>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center py-20"
              >
                <div className="w-16 h-16 rounded-2xl bg-gray-50 border border-border-light flex items-center justify-center mx-auto mb-5">
                  <PackageOpen size={28} className="text-text-secondary" />
                </div>
                <h3 className="font-heading text-xl font-bold text-text-primary mb-2">
                  No buying requirements found
                </h3>
                <p className="text-text-secondary text-sm max-w-md mx-auto mb-6">
                  There are no open buying requirements matching your filters right now. Check
                  back soon or post your own requirement.
                </p>
                <Link
                  href="/marketplace/post-requirement"
                  className="inline-flex items-center gap-2 bg-saffron hover:bg-saffron-light text-white font-bold text-sm px-6 py-3 rounded-xl transition-colors"
                >
                  Post a Requirement
                  <ArrowRight size={16} />
                </Link>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Bottom CTA */}
        <FadeIn>
          <div className="mt-16 bg-gray-50 border border-border-light rounded-2xl p-8 md:p-10 text-center">
            <span className="text-saffron text-sm font-semibold tracking-wider uppercase">
              For Global Buyers
            </span>
            <h2 className="font-heading text-2xl md:text-3xl font-extrabold text-text-primary mt-2 mb-3">
              Looking for Indian products?
            </h2>
            <p className="text-text-secondary text-sm md:text-base max-w-2xl mx-auto mb-6 leading-relaxed">
              Post your buying requirement and let Indian exporters come to you. Get competitive
              quotes from verified suppliers across India.
            </p>
            <Link
              href="/marketplace/post-requirement"
              className="inline-flex items-center gap-2 bg-saffron hover:bg-saffron-light text-white font-bold px-6 py-3 rounded-xl transition-colors"
            >
              Post Your Buying Requirement
              <ArrowRight size={16} />
            </Link>
          </div>
        </FadeIn>
      </div>
    </PublicPageLayout>
  );
}
