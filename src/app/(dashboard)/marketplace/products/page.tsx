'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  SlidersHorizontal,
  ChevronRight,
  ArrowLeft,
  Package,
  MapPin,
  ShieldCheck,
  ChevronLeft,
  ChevronDown,
  X,
  PackageOpen,
  Loader2,
} from 'lucide-react';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface Product {
  id: string;
  name: string;
  hsCode: string;
  category: string;
  priceMin: number;
  priceMax: number;
  priceUnit: string;
  currency: string;
  moq: number;
  moqUnit: string;
  certifications: string[];
  seller: {
    id: string;
    company: string;
    trustScore: 'gold' | 'silver' | 'bronze';
    location: string;
  };
}

interface Filters {
  search: string;
  category: string;
  hsCode: string;
  minPrice: string;
  maxPrice: string;
  minMOQ: string;
  maxMOQ: string;
}

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const LIMIT = 12;

const CATEGORIES = [
  'All',
  'Textiles',
  'Spices',
  'Chemicals',
  'Machinery',
  'Pharmaceuticals',
  'Gems & Jewelry',
  'Agriculture',
  'Electronics',
];

const TRUST_COLOR: Record<string, string> = {
  gold: 'bg-yellow-400',
  silver: 'bg-gray-400',
  bronze: 'bg-amber-700',
};

const TRUST_LABEL: Record<string, string> = {
  gold: 'Gold',
  silver: 'Silver',
  bronze: 'Bronze',
};

const EMPTY_FILTERS: Filters = {
  search: '',
  category: '',
  hsCode: '',
  minPrice: '',
  maxPrice: '',
  minMOQ: '',
  maxMOQ: '',
};

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function formatCurrency(n: number, currency = 'USD') {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(n);
}

/* ------------------------------------------------------------------ */
/*  Skeleton Card                                                      */
/* ------------------------------------------------------------------ */

function SkeletonCard() {
  return (
    <div className="bg-gray-50 border border-border-light rounded-2xl p-5 space-y-4 animate-pulse">
      <div className="h-5 w-3/4 bg-gray-100 rounded-lg" />
      <div className="flex gap-2">
        <div className="h-5 w-16 bg-gray-100 rounded-md" />
        <div className="h-5 w-20 bg-gray-100 rounded-md" />
      </div>
      <div className="h-6 w-1/2 bg-gray-100 rounded-lg" />
      <div className="h-4 w-1/3 bg-gray-100 rounded-md" />
      <div className="flex gap-1.5">
        <div className="h-4 w-12 bg-gray-100 rounded" />
        <div className="h-4 w-14 bg-gray-100 rounded" />
      </div>
      <div className="border-t border-border-light pt-4 mt-2 space-y-2">
        <div className="h-4 w-2/3 bg-gray-100 rounded-md" />
        <div className="flex gap-2">
          <div className="h-9 flex-1 bg-gray-100 rounded-xl" />
          <div className="h-9 flex-1 bg-gray-100 rounded-xl" />
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Page Component                                                     */
/* ------------------------------------------------------------------ */

export default function ProductsCatalogPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<Filters>({ ...EMPTY_FILTERS });
  const [appliedFilters, setAppliedFilters] = useState<Filters>({ ...EMPTY_FILTERS });
  const [page, setPage] = useState(0);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  /* Fetch products ------------------------------------------------- */
  const fetchProducts = useCallback(
    async (currentFilters: Filters, currentPage: number) => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (currentFilters.search) params.set('search', currentFilters.search);
        if (currentFilters.category && currentFilters.category !== 'All')
          params.set('category', currentFilters.category);
        if (currentFilters.hsCode) params.set('hsCode', currentFilters.hsCode);
        if (currentFilters.minPrice) params.set('minPrice', currentFilters.minPrice);
        if (currentFilters.maxPrice) params.set('maxPrice', currentFilters.maxPrice);
        if (currentFilters.minMOQ) params.set('minMOQ', currentFilters.minMOQ);
        if (currentFilters.maxMOQ) params.set('maxMOQ', currentFilters.maxMOQ);
        params.set('limit', String(LIMIT));
        params.set('offset', String(currentPage * LIMIT));

        const res = await fetch(`/api/marketplace/products?${params}`);
        const data = await res.json();
        const raw = data.products || data || [];
        const mapped: Product[] = (Array.isArray(raw) ? raw : []).map((p: Record<string, unknown>) => {
          const certs = p.certifications || p.certificates || [];
          let parsedCerts: string[] = [];
          if (Array.isArray(certs)) parsedCerts = certs as string[];
          else if (typeof certs === 'string') { try { parsedCerts = JSON.parse(certs); } catch { parsedCerts = []; } }

          const trustNum = Number((p as Record<string, unknown>).seller_trust_score ?? (p as Record<string, unknown>).trust_score ?? 0);
          const trustTier = trustNum >= 80 ? 'gold' : trustNum >= 60 ? 'silver' : 'bronze';

          return {
            id: String(p.id || ''),
            name: (p.product_name as string) || (p.name as string) || (p.productName as string) || '',
            hsCode: (p.hs_code as string) || (p.hsCode as string) || '',
            category: (p.category as string) || '',
            priceMin: Number(p.price_min ?? p.priceMin ?? p.min_price ?? 0),
            priceMax: Number(p.price_max ?? p.priceMax ?? p.max_price ?? 0),
            priceUnit: (p.price_unit as string) || (p.priceUnit as string) || (p.unit as string) || 'piece',
            currency: (p.currency as string) || 'USD',
            moq: Number(p.min_order_qty ?? p.moq ?? p.minOrderQty ?? 0),
            moqUnit: (p.moq_unit as string) || (p.moqUnit as string) || (p.unit as string) || 'pieces',
            certifications: parsedCerts,
            seller: {
              id: String(p.seller_id ?? (p as Record<string, unknown>).sellerId ?? ''),
              company: (p.seller_company as string) || (p.seller_name as string) || (p.sellerName as string) || '',
              trustScore: trustTier as 'gold' | 'silver' | 'bronze',
              location: (p.seller_location as string) || (p.sellerCity as string) || '',
            },
          };
        });
        setProducts(mapped);
        setTotalCount(data.total ?? mapped.length);
      } catch {
        setProducts([]);
        setTotalCount(0);
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    fetchProducts(appliedFilters, page);
  }, [page, appliedFilters, fetchProducts]);

  /* Filter handlers ------------------------------------------------ */
  function handleApplyFilters() {
    setPage(0);
    setAppliedFilters({ ...filters });
    setMobileFiltersOpen(false);
  }

  function handleClearFilters() {
    setFilters({ ...EMPTY_FILTERS });
    setAppliedFilters({ ...EMPTY_FILTERS });
    setPage(0);
  }

  function handleFilterChange(key: keyof Filters, value: string) {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }

  /* Pagination helpers --------------------------------------------- */
  const totalPages = Math.max(1, Math.ceil(totalCount / LIMIT));
  const showingFrom = totalCount === 0 ? 0 : page * LIMIT + 1;
  const showingTo = Math.min((page + 1) * LIMIT, totalCount);
  const hasActiveFilters = Object.values(appliedFilters).some(Boolean);

  /* ---------------------------------------------------------------- */
  /*  Render                                                           */
  /* ---------------------------------------------------------------- */

  return (
    <div className="min-h-screen bg-content-bg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* ---- Header ---- */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 0.61, 0.36, 1] }}
        >
          {/* Breadcrumb */}
          <nav className="flex items-center gap-1.5 text-sm text-text-secondary mb-6">
            <Link href="/marketplace" className="hover:text-teal transition-colors">
              Marketplace
            </Link>
            <ChevronRight size={14} className="text-text-secondary/50" />
            <span className="text-text-primary">Products</span>
          </nav>

          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
            <div>
              <h1 className="font-heading text-3xl sm:text-4xl font-bold text-text-primary mb-2">
                Product Catalog
              </h1>
              <p className="text-text-secondary text-sm sm:text-base">
                Browse 20,000+ products from verified Indian exporters
              </p>
            </div>
            <Link
              href="/marketplace"
              className="flex items-center gap-2 text-sm text-saffron hover:text-saffron-light transition-colors shrink-0"
            >
              <ArrowLeft size={16} />
              Back to Marketplace
            </Link>
          </div>
        </motion.div>

        {/* ---- Filters Bar ---- */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.1, ease: [0.22, 0.61, 0.36, 1] }}
          className="bg-gray-50 border border-border-light rounded-2xl p-4 sm:p-5 mb-8"
        >
          {/* Mobile toggle */}
          <button
            onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
            className="flex sm:hidden items-center justify-between w-full text-text-primary"
          >
            <span className="flex items-center gap-2 text-sm font-medium">
              <SlidersHorizontal size={16} />
              Filters
              {hasActiveFilters && (
                <span className="w-2 h-2 rounded-full bg-saffron" />
              )}
            </span>
            <ChevronDown
              size={16}
              className={`transition-transform ${mobileFiltersOpen ? 'rotate-180' : ''}`}
            />
          </button>

          {/* Filter fields */}
          <div className={`${mobileFiltersOpen ? 'block' : 'hidden'} sm:block mt-4 sm:mt-0`}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {/* Search */}
              <div className="relative lg:col-span-2">
                <Search
                  size={16}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary/50"
                />
                <input
                  type="text"
                  placeholder="Search products..."
                  value={filters.search}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleApplyFilters()}
                  className="w-full bg-white border border-border-light rounded-xl pl-10 pr-4 py-3 text-text-primary placeholder:text-text-secondary/50 focus:border-saffron/50 focus:outline-none text-sm"
                />
              </div>

              {/* Category */}
              <div className="relative">
                <select
                  value={filters.category}
                  onChange={(e) => handleFilterChange('category', e.target.value)}
                  className="w-full bg-white border border-border-light rounded-xl px-4 py-3 text-text-primary text-sm focus:border-saffron/50 focus:outline-none appearance-none cursor-pointer"
                >
                  <option value="">Category</option>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={14}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-text-secondary/50 pointer-events-none"
                />
              </div>

              {/* HS Code */}
              <input
                type="text"
                placeholder="HS Code prefix"
                value={filters.hsCode}
                onChange={(e) => handleFilterChange('hsCode', e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleApplyFilters()}
                className="w-full bg-white border border-border-light rounded-xl px-4 py-3 text-text-primary placeholder:text-text-secondary/50 focus:border-saffron/50 focus:outline-none text-sm"
              />
            </div>

            {/* Second row: Price / MOQ ranges */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-3">
              <input
                type="number"
                placeholder="Min Price"
                value={filters.minPrice}
                onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                className="w-full bg-white border border-border-light rounded-xl px-4 py-3 text-text-primary placeholder:text-text-secondary/50 focus:border-saffron/50 focus:outline-none text-sm"
              />
              <input
                type="number"
                placeholder="Max Price"
                value={filters.maxPrice}
                onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                className="w-full bg-white border border-border-light rounded-xl px-4 py-3 text-text-primary placeholder:text-text-secondary/50 focus:border-saffron/50 focus:outline-none text-sm"
              />
              <input
                type="number"
                placeholder="Min MOQ"
                value={filters.minMOQ}
                onChange={(e) => handleFilterChange('minMOQ', e.target.value)}
                className="w-full bg-white border border-border-light rounded-xl px-4 py-3 text-text-primary placeholder:text-text-secondary/50 focus:border-saffron/50 focus:outline-none text-sm"
              />
              <input
                type="number"
                placeholder="Max MOQ"
                value={filters.maxMOQ}
                onChange={(e) => handleFilterChange('maxMOQ', e.target.value)}
                className="w-full bg-white border border-border-light rounded-xl px-4 py-3 text-text-primary placeholder:text-text-secondary/50 focus:border-saffron/50 focus:outline-none text-sm"
              />
            </div>

            {/* Actions row */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mt-4">
              <div className="flex gap-2">
                <button
                  onClick={handleApplyFilters}
                  className="bg-saffron hover:bg-saffron-light text-white rounded-xl px-5 py-2.5 text-sm font-medium transition-colors"
                >
                  Apply Filters
                </button>
                <button
                  onClick={handleClearFilters}
                  className="bg-gray-50 hover:bg-gray-100 border border-border-light rounded-xl px-5 py-2.5 text-sm text-text-primary transition-colors"
                >
                  Clear
                </button>
              </div>
              {!loading && (
                <p className="text-text-secondary text-sm">
                  {totalCount.toLocaleString()} product{totalCount !== 1 ? 's' : ''} found
                </p>
              )}
            </div>
          </div>
        </motion.div>

        {/* ---- Product Grid ---- */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : products.length === 0 ? (
          /* Empty state */
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="flex flex-col items-center justify-center py-24 text-center"
          >
            <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center mb-5">
              <PackageOpen size={28} className="text-text-secondary" />
            </div>
            <h3 className="font-heading text-lg font-semibold text-text-primary mb-2">
              No products found
            </h3>
            <p className="text-text-secondary text-sm max-w-md mb-6">
              Try broadening your search or adjusting the filters to find what you&apos;re looking
              for.
            </p>
            <button
              onClick={handleClearFilters}
              className="bg-gray-50 hover:bg-gray-100 border border-border-light rounded-xl px-5 py-2.5 text-sm text-text-primary transition-colors"
            >
              Clear All Filters
            </button>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.15 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
          >
            <AnimatePresence mode="popLayout">
              {products.map((product, idx) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{
                    duration: 0.4,
                    delay: idx * 0.04,
                    ease: [0.22, 0.61, 0.36, 1],
                  }}
                  className="bg-gray-50 border border-border-light rounded-2xl p-5 flex flex-col hover:border-border-light transition-colors"
                >
                  {/* Name */}
                  <h3 className="font-heading font-bold text-text-primary text-base leading-snug mb-3 line-clamp-2">
                    {product.name}
                  </h3>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-2 mb-3">
                    <span className="bg-gray-50 text-text-secondary text-xs px-2 py-0.5 rounded-md">
                      HS {product.hsCode}
                    </span>
                    <span className="bg-saffron/10 text-saffron text-xs px-2 py-0.5 rounded-md">
                      {product.category}
                    </span>
                  </div>

                  {/* Price */}
                  <p className="text-saffron font-bold text-sm mb-1">
                    {formatCurrency(product.priceMin, product.currency)} &ndash;{' '}
                    {formatCurrency(product.priceMax, product.currency)} / {product.priceUnit}
                  </p>

                  {/* MOQ */}
                  <p className="text-text-secondary text-sm mb-3">
                    Min. Order: {product.moq.toLocaleString()} {product.moqUnit}
                  </p>

                  {/* Certifications */}
                  {product.certifications.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {product.certifications.map((cert) => (
                        <span
                          key={cert}
                          className="bg-green-500/10 text-green-400 text-[10px] px-1.5 py-0.5 rounded font-medium"
                        >
                          {cert}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Divider */}
                  <div className="border-t border-border-light mt-auto pt-4">
                    {/* Supplier info */}
                    <div className="flex items-center gap-2 mb-3">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <ShieldCheck size={13} className="text-text-secondary shrink-0" />
                        <span className="text-text-primary text-xs truncate">
                          {product.seller.company}
                        </span>
                      </div>
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${
                          TRUST_COLOR[product.seller.trustScore] || 'bg-gray-500'
                        }`}
                        title={`${TRUST_LABEL[product.seller.trustScore] || ''} Trust`}
                      />
                      <span className="flex items-center gap-0.5 text-text-secondary text-xs shrink-0 ml-auto">
                        <MapPin size={11} />
                        {product.seller.location}
                      </span>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2">
                      <Link
                        href="/register/buyer"
                        className="flex-1 bg-saffron hover:bg-saffron-light text-white rounded-xl py-2 text-sm font-medium text-center transition-colors"
                      >
                        Get Quote
                      </Link>
                      <Link
                        href={`/marketplace/supplier/${product.seller.id}`}
                        className="flex-1 bg-gray-50 hover:bg-gray-100 border border-border-light rounded-xl py-2 text-sm text-text-primary text-center transition-colors"
                      >
                        View Supplier
                      </Link>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}

        {/* ---- Pagination ---- */}
        {!loading && products.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.35, delay: 0.25 }}
            className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-10"
          >
            <p className="text-text-secondary text-sm">
              Showing {showingFrom}&ndash;{showingTo} of {totalCount.toLocaleString()} products
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                disabled={page === 0}
                className="flex items-center gap-1.5 bg-gray-50 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed border border-border-light rounded-xl px-4 py-2.5 text-sm text-text-primary transition-colors"
              >
                <ChevronLeft size={15} />
                Previous
              </button>
              <span className="text-text-secondary text-sm px-2">
                {page + 1} / {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                disabled={page >= totalPages - 1}
                className="flex items-center gap-1.5 bg-gray-50 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed border border-border-light rounded-xl px-4 py-2.5 text-sm text-text-primary transition-colors"
              >
                Next
                <ChevronRight size={15} />
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
