'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { FadeIn, StaggerContainer, StaggerItem, GlowOrb, Skeleton } from '@/components/motion';
import { LogoFull } from '@/components/Logo';
import {
  Search, MapPin, Star, Clock, ArrowRight, ChevronDown,
  Shirt, Leaf, FlaskConical, Wrench, Pill, Gem, Wheat, Cpu,
  Globe, Users, Package, TrendingUp, Shield, Send,
  Building2, CheckCircle, Handshake, Menu, X,
} from 'lucide-react';

// ========== Helpers ==========

function getCountryFlag(country: string): string {
  const flags: Record<string, string> = {
    'UAE': '\u{1F1E6}\u{1F1EA}', 'China': '\u{1F1E8}\u{1F1F3}', 'United Kingdom': '\u{1F1EC}\u{1F1E7}', 'USA': '\u{1F1FA}\u{1F1F8}',
    'Germany': '\u{1F1E9}\u{1F1EA}', 'Brazil': '\u{1F1E7}\u{1F1F7}', 'France': '\u{1F1EB}\u{1F1F7}', 'Japan': '\u{1F1EF}\u{1F1F5}',
    'Saudi Arabia': '\u{1F1F8}\u{1F1E6}', 'Australia': '\u{1F1E6}\u{1F1FA}', 'Canada': '\u{1F1E8}\u{1F1E6}', 'India': '\u{1F1EE}\u{1F1F3}',
    'Turkey': '\u{1F1F9}\u{1F1F7}', 'South Korea': '\u{1F1F0}\u{1F1F7}', 'Indonesia': '\u{1F1EE}\u{1F1E9}', 'Malaysia': '\u{1F1F2}\u{1F1FE}',
    'Singapore': '\u{1F1F8}\u{1F1EC}', 'Netherlands': '\u{1F1F3}\u{1F1F1}', 'Italy': '\u{1F1EE}\u{1F1F9}', 'Spain': '\u{1F1EA}\u{1F1F8}',
  };
  return flags[country] || '\u{1F30D}';
}

function getTrustBadge(score: number) {
  if (score >= 80) return { label: 'Trusted Exporter', color: 'text-yellow-400', bg: 'bg-yellow-400/10 border-yellow-400/20' };
  if (score >= 60) return { label: 'Verified Seller', color: 'text-gray-300', bg: 'bg-gray-300/10 border-gray-300/20' };
  if (score >= 40) return { label: 'Active Seller', color: 'text-orange-400', bg: 'bg-orange-400/10 border-orange-400/20' };
  return { label: '', color: '', bg: '' };
}

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          size={14}
          className={i <= Math.round(rating) ? 'text-yellow-400 fill-yellow-400' : 'text-white/20'}
        />
      ))}
      <span className="text-xs text-gray-text ml-1">{rating.toFixed(1)}</span>
    </div>
  );
}

// ========== Types ==========

interface Supplier {
  id: string;
  companyName: string;
  trustScore: number;
  city: string;
  state: string;
  categories: string[];
  responseTime: string;
  totalTrades: number;
  rating: number;
}

interface Requirement {
  id: string;
  productName: string;
  quantity: number;
  unit: string;
  targetPrice: number;
  currency: string;
  deliveryPort: string;
  buyerCountry: string;
  deadline: string;
}

// ========== Data ==========

const categories = [
  { name: 'Textiles', icon: Shirt, count: '4,200+', slug: 'textiles' },
  { name: 'Spices', icon: Leaf, count: '2,800+', slug: 'spices' },
  { name: 'Chemicals', icon: FlaskConical, count: '3,100+', slug: 'chemicals' },
  { name: 'Machinery', icon: Wrench, count: '1,900+', slug: 'machinery' },
  { name: 'Pharmaceuticals', icon: Pill, count: '2,400+', slug: 'pharmaceuticals' },
  { name: 'Gems & Jewelry', icon: Gem, count: '1,600+', slug: 'gems-jewelry' },
  { name: 'Agriculture', icon: Wheat, count: '3,500+', slug: 'agriculture' },
  { name: 'Electronics', icon: Cpu, count: '2,100+', slug: 'electronics' },
];

const stats = [
  { label: 'Suppliers', value: '10,000+', icon: Building2 },
  { label: 'Products', value: '20,000+', icon: Package },
  { label: 'Countries', value: '50+', icon: Globe },
  { label: 'Trade Volume', value: '\u20B9500Cr+', icon: TrendingUp },
];

const quickLinks = ['Cotton Textiles', 'Basmati Rice', 'Turmeric Powder', 'Granite Tiles', 'Auto Parts', 'Steel Pipes', 'Organic Spices', 'Leather Goods'];

// ========== Fallback Data ==========

const fallbackSuppliers: Supplier[] = [
  { id: '1', companyName: 'Vardhman Textiles Ltd', trustScore: 92, city: 'Ludhiana', state: 'Punjab', categories: ['Cotton Fabrics', 'Yarn', 'Garments'], responseTime: '< 2 hrs', totalTrades: 1240, rating: 4.8 },
  { id: '2', companyName: 'Aarti Industries Limited', trustScore: 88, city: 'Mumbai', state: 'Maharashtra', categories: ['Specialty Chemicals', 'Pharmaceuticals', 'Agrochemicals'], responseTime: '< 4 hrs', totalTrades: 890, rating: 4.6 },
  { id: '3', companyName: 'Everest Spices Export', trustScore: 85, city: 'Kochi', state: 'Kerala', categories: ['Spices', 'Masala Blends', 'Essential Oils'], responseTime: '< 1 hr', totalTrades: 2100, rating: 4.9 },
  { id: '4', companyName: 'Rajesh Exports Limited', trustScore: 95, city: 'Bengaluru', state: 'Karnataka', categories: ['Gold Jewelry', 'Diamond Jewelry', 'Silver Artifacts'], responseTime: '< 3 hrs', totalTrades: 3400, rating: 4.7 },
  { id: '5', companyName: 'Bharat Forge Limited', trustScore: 90, city: 'Pune', state: 'Maharashtra', categories: ['Auto Components', 'Industrial Machinery', 'Defense Parts'], responseTime: '< 2 hrs', totalTrades: 1560, rating: 4.5 },
  { id: '6', companyName: 'Welspun India Ltd', trustScore: 82, city: 'Anjar', state: 'Gujarat', categories: ['Home Textiles', 'Terry Towels', 'Bed Sheets'], responseTime: '< 3 hrs', totalTrades: 980, rating: 4.4 },
];

const fallbackRequirements: Requirement[] = [
  { id: '1', productName: 'Organic Turmeric Powder (Alleppey Finger)', quantity: 25, unit: 'MT', targetPrice: 2800, currency: 'USD', deliveryPort: 'Jebel Ali', buyerCountry: 'UAE', deadline: '2026-04-15' },
  { id: '2', productName: 'Cotton Grey Fabric 40s Count', quantity: 50000, unit: 'meters', targetPrice: 1.2, currency: 'USD', deliveryPort: 'Shanghai', buyerCountry: 'China', deadline: '2026-04-30' },
  { id: '3', productName: 'Granite Slabs (Black Galaxy)', quantity: 500, unit: 'sqm', targetPrice: 45, currency: 'USD', deliveryPort: 'Hamburg', buyerCountry: 'Germany', deadline: '2026-05-10' },
  { id: '4', productName: 'Basmati Rice 1121 Sella', quantity: 100, unit: 'MT', targetPrice: 950, currency: 'USD', deliveryPort: 'Dammam', buyerCountry: 'Saudi Arabia', deadline: '2026-04-20' },
];

// ========== Skeleton Components ==========

function SupplierCardSkeleton() {
  return (
    <div className="glass-card rounded-2xl p-6 space-y-4">
      <div className="flex items-start justify-between">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-6 w-28 rounded-full" />
      </div>
      <Skeleton className="h-4 w-36" />
      <div className="flex gap-2">
        <Skeleton className="h-6 w-20 rounded-full" />
        <Skeleton className="h-6 w-24 rounded-full" />
        <Skeleton className="h-6 w-20 rounded-full" />
      </div>
      <div className="flex items-center gap-4">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-4 w-24" />
      </div>
      <Skeleton className="h-4 w-28" />
      <div className="flex gap-3 pt-2">
        <Skeleton className="h-10 w-full rounded-xl" />
        <Skeleton className="h-10 w-full rounded-xl" />
      </div>
    </div>
  );
}

function RequirementCardSkeleton() {
  return (
    <div className="glass-card rounded-2xl p-6 space-y-3">
      <Skeleton className="h-5 w-full" />
      <Skeleton className="h-4 w-32" />
      <Skeleton className="h-4 w-40" />
      <Skeleton className="h-4 w-28" />
      <Skeleton className="h-4 w-36" />
      <Skeleton className="h-10 w-full rounded-xl mt-2" />
    </div>
  );
}

// ========== Inquiry Modal ==========

function InquiryModal({ supplier, onClose }: { supplier: Supplier; onClose: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ duration: 0.3, ease: [0.22, 0.61, 0.36, 1] }}
        className="glass-card rounded-2xl p-6 sm:p-8 w-full max-w-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-heading text-xl font-bold text-white-off">Send Inquiry</h3>
          <button onClick={onClose} className="text-gray-text hover:text-white-off transition-colors p-1">
            <X size={20} />
          </button>
        </div>
        <p className="text-gray-text text-sm mb-6">
          To send an inquiry to <span className="text-white-off font-medium">{supplier.companyName}</span>, please register as a buyer first.
        </p>
        <div className="flex flex-col sm:flex-row gap-3">
          <Link
            href="/register/buyer"
            className="flex-1 bg-saffron hover:bg-saffron-light text-white font-semibold rounded-xl px-6 py-3 text-center transition-colors btn-glow"
          >
            Register as Buyer
          </Link>
          <button
            onClick={onClose}
            className="flex-1 border border-white/10 text-white-off rounded-xl px-6 py-3 hover:bg-white/5 transition-colors"
          >
            Cancel
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ========== Main Page ==========

export default function MarketplacePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [requirements, setRequirements] = useState<Requirement[]>([]);
  const [loadingSuppliers, setLoadingSuppliers] = useState(true);
  const [loadingRequirements, setLoadingRequirements] = useState(true);
  const [inquirySupplier, setInquirySupplier] = useState<Supplier | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [categoryDropdownOpen, setCategoryDropdownOpen] = useState(false);

  // Fetch suppliers
  useEffect(() => {
    setLoadingSuppliers(true);
    const params = new URLSearchParams({ limit: '6' });
    if (selectedCategory !== 'all') params.set('category', selectedCategory);
    if (searchQuery.trim()) params.set('q', searchQuery.trim());

    fetch(`/api/marketplace/suppliers?${params}`)
      .then((res) => {
        if (!res.ok) throw new Error('Failed');
        return res.json();
      })
      .then((data) => {
        const raw = data.suppliers || data || [];
        // Map API fields to component's Supplier interface
        const mapped: Supplier[] = (Array.isArray(raw) ? raw : []).map((s: Record<string, unknown>) => ({
          id: String(s.id || ''),
          companyName: String(s.company || s.companyName || s.name || ''),
          trustScore: Number(s.trust_score ?? s.trustScore ?? 0),
          city: String(s.city || ''),
          state: String(s.state || ''),
          categories: (() => {
            const cats = s.export_categories || s.categories;
            if (Array.isArray(cats)) return cats as string[];
            if (typeof cats === 'string') { try { const p = JSON.parse(cats); return Array.isArray(p) ? p : []; } catch { return []; } }
            return [];
          })(),
          responseTime: String(s.avg_response_time || s.responseTime || '< 24 hrs'),
          totalTrades: Number(s.total_trades ?? s.totalTrades ?? 0),
          rating: Number(s.avg_rating ?? s.rating ?? 0),
        }));
        setSuppliers(mapped.length > 0 ? mapped : fallbackSuppliers);
        setLoadingSuppliers(false);
      })
      .catch(() => {
        // Use fallback data if API isn't ready
        let filtered = fallbackSuppliers;
        if (selectedCategory !== 'all') {
          filtered = filtered.filter((s) =>
            s.categories.some((c) => c.toLowerCase().includes(selectedCategory.toLowerCase()))
          );
        }
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          filtered = filtered.filter(
            (s) =>
              s.companyName.toLowerCase().includes(q) ||
              s.categories.some((c) => c.toLowerCase().includes(q))
          );
        }
        setSuppliers(filtered.length > 0 ? filtered : fallbackSuppliers);
        setLoadingSuppliers(false);
      });
  }, [selectedCategory, searchQuery]);

  // Fetch requirements
  useEffect(() => {
    setLoadingRequirements(true);
    fetch('/api/marketplace/requirements?limit=4')
      .then((res) => {
        if (!res.ok) throw new Error('Failed');
        return res.json();
      })
      .then((data) => {
        const raw = data.requirements || data || [];
        const mapped = (Array.isArray(raw) ? raw : []).map((r: Record<string, unknown>) => ({
          id: (r.id as string) || '',
          productName: (r.product_name as string) || (r.productName as string) || '',
          quantity: (r.quantity as number) || 0,
          unit: (r.unit as string) || 'pieces',
          targetPrice: (r.target_price as number) ?? (r.targetPrice as number) ?? 0,
          currency: (r.currency as string) || 'USD',
          deliveryPort: (r.delivery_port as string) || (r.deliveryPort as string) || '',
          buyerCountry: (r.buyer_country as string) || (r.buyerCountry as string) || '',
          deadline: (r.deadline as string) || '',
        }));
        setRequirements(mapped.length > 0 ? mapped : fallbackRequirements);
        setLoadingRequirements(false);
      })
      .catch(() => {
        setRequirements(fallbackRequirements);
        setLoadingRequirements(false);
      });
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // search triggers via useEffect on searchQuery
  };

  const handleCategoryFilter = (slug: string) => {
    setSelectedCategory(slug);
    // Scroll to suppliers section
    document.getElementById('suppliers')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-navy">
      {/* ========== Nav ========== */}
      <nav className="sticky top-0 z-40 glass border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/">
              <LogoFull size="small" />
            </Link>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-6">
              <Link href="/marketplace" className="text-saffron font-medium text-sm">Marketplace</Link>
              <Link href="/marketplace/buying-requirements" className="text-gray-text hover:text-white-off text-sm transition-colors">Buying Requirements</Link>
              <Link href="/marketplace/products" className="text-gray-text hover:text-white-off text-sm transition-colors">Products</Link>
              <Link href="/tools" className="text-gray-text hover:text-white-off text-sm transition-colors">Trade Tools</Link>
            </div>

            <div className="hidden md:flex items-center gap-3">
              <Link href="/login" className="text-gray-text hover:text-white-off text-sm transition-colors px-4 py-2">
                Sign In
              </Link>
              <Link href="/register/buyer" className="bg-saffron hover:bg-saffron-light text-white text-sm font-semibold rounded-xl px-5 py-2.5 transition-colors btn-glow">
                Register Free
              </Link>
            </div>

            {/* Mobile menu button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden text-white-off p-2"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="md:hidden overflow-hidden border-t border-white/5"
            >
              <div className="px-4 py-4 space-y-3">
                <Link href="/marketplace" className="block text-saffron font-medium text-sm py-2" onClick={() => setMobileMenuOpen(false)}>Marketplace</Link>
                <Link href="/marketplace/buying-requirements" className="block text-gray-text text-sm py-2" onClick={() => setMobileMenuOpen(false)}>Buying Requirements</Link>
                <Link href="/marketplace/products" className="block text-gray-text text-sm py-2" onClick={() => setMobileMenuOpen(false)}>Products</Link>
                <Link href="/tools" className="block text-gray-text text-sm py-2" onClick={() => setMobileMenuOpen(false)}>Trade Tools</Link>
                <div className="pt-3 border-t border-white/5 flex flex-col gap-2">
                  <Link href="/login" className="text-gray-text text-sm py-2 text-center" onClick={() => setMobileMenuOpen(false)}>Sign In</Link>
                  <Link href="/register/buyer" className="bg-saffron hover:bg-saffron-light text-white text-sm font-semibold rounded-xl px-5 py-2.5 text-center transition-colors" onClick={() => setMobileMenuOpen(false)}>Register Free</Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* ========== HERO ========== */}
      <section className="relative overflow-hidden">
        <GlowOrb className="w-[600px] h-[600px] -top-40 -right-40" color="saffron" />
        <GlowOrb className="w-[400px] h-[400px] top-20 -left-40" color="blue" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-20 pb-12">
          <FadeIn className="text-center max-w-4xl mx-auto">
            <div className="badge badge-saffron mb-6 inline-flex">
              <Shield size={14} />
              <span>Verified Indian Exporters Only</span>
            </div>

            <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold text-white-off leading-tight mb-6">
              Connect with Verified{' '}
              <span className="text-gradient-saffron">Indian Exporters</span>
            </h1>

            <p className="text-gray-text text-lg sm:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
              India&apos;s largest B2B trade marketplace. Source products directly from verified manufacturers and exporters.
            </p>
          </FadeIn>

          {/* Stats Bar */}
          <FadeIn delay={0.15}>
            <div className="flex flex-wrap justify-center gap-4 sm:gap-8 mb-10">
              {stats.map((stat) => (
                <div key={stat.label} className="flex items-center gap-2 text-center">
                  <stat.icon size={18} className="text-saffron" />
                  <span className="text-white-off font-heading font-bold text-lg">{stat.value}</span>
                  <span className="text-gray-text text-sm">{stat.label}</span>
                </div>
              ))}
            </div>
          </FadeIn>

          {/* Search Bar */}
          <FadeIn delay={0.25}>
            <form onSubmit={handleSearch} className="max-w-3xl mx-auto">
              <div className="glass-card rounded-2xl p-2 flex flex-col sm:flex-row gap-2">
                <div className="flex-1 relative">
                  <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-text" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search products, suppliers, categories..."
                    className="w-full bg-navy border border-white/10 rounded-xl pl-11 pr-4 py-3 text-white-off placeholder:text-gray-text/60 focus:outline-none focus:border-saffron/40 transition-colors"
                  />
                </div>

                {/* Category Dropdown */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setCategoryDropdownOpen(!categoryDropdownOpen)}
                    className="w-full sm:w-44 bg-navy border border-white/10 rounded-xl px-4 py-3 text-white-off text-sm flex items-center justify-between gap-2 hover:border-white/20 transition-colors"
                  >
                    <span className="truncate">
                      {selectedCategory === 'all' ? 'All Categories' : categories.find((c) => c.slug === selectedCategory)?.name || 'All Categories'}
                    </span>
                    <ChevronDown size={16} className={`text-gray-text transition-transform ${categoryDropdownOpen ? 'rotate-180' : ''}`} />
                  </button>

                  <AnimatePresence>
                    {categoryDropdownOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.2 }}
                        className="absolute top-full mt-1 left-0 right-0 sm:w-52 bg-navy-light border border-white/10 rounded-xl shadow-2xl overflow-hidden z-20"
                      >
                        <button
                          type="button"
                          onClick={() => { setSelectedCategory('all'); setCategoryDropdownOpen(false); }}
                          className={`w-full text-left px-4 py-2.5 text-sm hover:bg-white/5 transition-colors ${selectedCategory === 'all' ? 'text-saffron' : 'text-white-off'}`}
                        >
                          All Categories
                        </button>
                        {categories.map((cat) => (
                          <button
                            key={cat.slug}
                            type="button"
                            onClick={() => { setSelectedCategory(cat.slug); setCategoryDropdownOpen(false); }}
                            className={`w-full text-left px-4 py-2.5 text-sm hover:bg-white/5 transition-colors ${selectedCategory === cat.slug ? 'text-saffron' : 'text-white-off'}`}
                          >
                            {cat.name}
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <button
                  type="submit"
                  className="bg-saffron hover:bg-saffron-light text-white font-semibold rounded-xl px-8 py-3 transition-colors btn-glow flex items-center justify-center gap-2"
                >
                  <Search size={18} />
                  <span>Search</span>
                </button>
              </div>
            </form>
          </FadeIn>

          {/* Quick Links */}
          <FadeIn delay={0.35}>
            <div className="flex flex-wrap justify-center gap-2 mt-6 max-w-3xl mx-auto">
              <span className="text-gray-text text-xs mt-1">Popular:</span>
              {quickLinks.map((link) => (
                <button
                  key={link}
                  onClick={() => setSearchQuery(link)}
                  className="text-xs text-gray-text hover:text-saffron border border-white/8 hover:border-saffron/30 rounded-full px-3 py-1 transition-colors"
                >
                  {link}
                </button>
              ))}
            </div>
          </FadeIn>
        </div>
      </section>

      {/* ========== CATEGORIES GRID ========== */}
      <section className="section-padding bg-navy-light/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeIn className="text-center mb-12">
            <h2 className="font-heading text-3xl sm:text-4xl font-bold text-white-off mb-3">
              Browse by Category
            </h2>
            <p className="text-gray-text max-w-xl mx-auto">
              Explore India&apos;s top export categories and connect with verified suppliers
            </p>
          </FadeIn>

          <StaggerContainer className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4" staggerDelay={0.06}>
            {categories.map((cat) => {
              const Icon = cat.icon;
              const isActive = selectedCategory === cat.slug;
              return (
                <StaggerItem key={cat.slug}>
                  <button
                    onClick={() => handleCategoryFilter(cat.slug)}
                    className={`w-full glass-card rounded-2xl p-5 sm:p-6 text-left group cursor-pointer transition-all ${
                      isActive ? 'border-saffron/40 bg-saffron/5' : ''
                    }`}
                  >
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-3 transition-colors ${
                      isActive ? 'bg-saffron/20' : 'bg-white/5 group-hover:bg-saffron/10'
                    }`}>
                      <Icon size={24} className={isActive ? 'text-saffron' : 'text-gray-text group-hover:text-saffron transition-colors'} />
                    </div>
                    <h3 className="font-heading font-semibold text-white-off text-sm sm:text-base mb-1">{cat.name}</h3>
                    <p className="text-gray-text text-xs">{cat.count} products</p>
                  </button>
                </StaggerItem>
              );
            })}
          </StaggerContainer>
        </div>
      </section>

      {/* ========== FEATURED SUPPLIERS ========== */}
      <section id="suppliers" className="section-padding">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeIn className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
            <div>
              <h2 className="font-heading text-3xl sm:text-4xl font-bold text-white-off mb-3">
                Featured Suppliers
              </h2>
              <p className="text-gray-text">
                {selectedCategory !== 'all'
                  ? `Showing suppliers in ${categories.find((c) => c.slug === selectedCategory)?.name || selectedCategory}`
                  : 'Top-rated, verified exporters ready to ship worldwide'}
              </p>
            </div>
            {selectedCategory !== 'all' && (
              <button
                onClick={() => setSelectedCategory('all')}
                className="text-saffron hover:text-saffron-light text-sm font-medium flex items-center gap-1 transition-colors"
              >
                Clear filter <X size={14} />
              </button>
            )}
          </FadeIn>

          {loadingSuppliers ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <SupplierCardSkeleton key={i} />
              ))}
            </div>
          ) : (
            <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" staggerDelay={0.08}>
              {suppliers.map((supplier) => {
                const badge = getTrustBadge(supplier.trustScore);
                return (
                  <StaggerItem key={supplier.id}>
                    <div className="glass-card rounded-2xl p-6 h-full flex flex-col">
                      {/* Header */}
                      <div className="flex items-start justify-between mb-3">
                        <h3 className="font-heading font-bold text-white-off text-lg leading-tight pr-2">
                          {supplier.companyName}
                        </h3>
                        {badge.label && (
                          <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full border whitespace-nowrap ${badge.bg} ${badge.color}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${badge.color === 'text-yellow-400' ? 'bg-yellow-400' : badge.color === 'text-gray-300' ? 'bg-gray-300' : 'bg-orange-400'}`} />
                            {badge.label}
                          </span>
                        )}
                      </div>

                      {/* Location */}
                      <div className="flex items-center gap-1.5 text-gray-text text-sm mb-3">
                        <MapPin size={14} />
                        <span>{supplier.city}, {supplier.state}</span>
                      </div>

                      {/* Category Tags */}
                      <div className="flex flex-wrap gap-1.5 mb-4">
                        {supplier.categories.slice(0, 3).map((cat) => (
                          <span
                            key={cat}
                            className="text-xs bg-white/5 border border-white/8 text-gray-text rounded-full px-2.5 py-0.5"
                          >
                            {cat}
                          </span>
                        ))}
                      </div>

                      {/* Stats */}
                      <div className="flex items-center gap-4 text-sm text-gray-text mb-3">
                        <div className="flex items-center gap-1">
                          <Clock size={13} />
                          <span>{supplier.responseTime}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Handshake size={13} />
                          <span>{supplier.totalTrades.toLocaleString()} trades</span>
                        </div>
                      </div>

                      {/* Rating */}
                      <div className="mb-5">
                        <StarRating rating={supplier.rating} />
                      </div>

                      {/* Actions */}
                      <div className="flex gap-3 mt-auto">
                        <Link
                          href={`/marketplace/supplier/${supplier.id}`}
                          className="flex-1 border border-white/10 text-white-off rounded-xl px-4 py-2.5 text-sm font-medium text-center hover:bg-white/5 transition-colors"
                        >
                          View Profile
                        </Link>
                        <button
                          onClick={() => setInquirySupplier(supplier)}
                          className="flex-1 bg-saffron hover:bg-saffron-light text-white rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors btn-glow flex items-center justify-center gap-1.5"
                        >
                          <Send size={14} />
                          Send Inquiry
                        </button>
                      </div>
                    </div>
                  </StaggerItem>
                );
              })}
            </StaggerContainer>
          )}

          {/* View All Link */}
          <FadeIn delay={0.3} className="text-center mt-10">
            <Link
              href="/marketplace/products"
              className="inline-flex items-center gap-2 text-saffron hover:text-saffron-light font-medium transition-colors group"
            >
              View All Suppliers
              <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </FadeIn>
        </div>
      </section>

      {/* ========== LATEST BUYING REQUIREMENTS ========== */}
      <section className="section-padding bg-navy-light/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeIn className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
            <div>
              <h2 className="font-heading text-3xl sm:text-4xl font-bold text-white-off mb-3">
                Latest Buying Requirements
              </h2>
              <p className="text-gray-text">
                Global buyers looking for Indian products. Can you supply?
              </p>
            </div>
            <Link
              href="/marketplace/buying-requirements"
              className="text-saffron hover:text-saffron-light text-sm font-medium flex items-center gap-1 transition-colors group"
            >
              View All Requirements
              <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </FadeIn>

          {loadingRequirements ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <RequirementCardSkeleton key={i} />
              ))}
            </div>
          ) : (
            <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6" staggerDelay={0.08}>
              {requirements.map((req) => (
                <StaggerItem key={req.id}>
                  <div className="glass-card rounded-2xl p-6 h-full flex flex-col">
                    <h3 className="font-heading font-bold text-white-off text-base mb-3 leading-snug line-clamp-2">
                      {req.productName}
                    </h3>

                    <div className="space-y-2 text-sm flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-text">Quantity</span>
                        <span className="text-white-off font-medium">{req.quantity.toLocaleString()} {req.unit}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-text">Target Price</span>
                        <span className="text-white-off font-medium">{req.currency} {req.targetPrice.toLocaleString()}/{req.unit === 'MT' ? 'MT' : 'unit'}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-text">Port</span>
                        <span className="text-white-off">{req.deliveryPort}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-text">Buyer</span>
                        <span className="text-white-off">
                          {getCountryFlag(req.buyerCountry)} {req.buyerCountry}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-text">Deadline</span>
                        <span className="text-white-off">
                          {new Date(req.deadline).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </span>
                      </div>
                    </div>

                    <Link
                      href="/register/buyer"
                      className="mt-4 w-full bg-saffron/10 hover:bg-saffron/20 border border-saffron/20 hover:border-saffron/40 text-saffron rounded-xl px-4 py-2.5 text-sm font-semibold text-center transition-colors flex items-center justify-center gap-1.5"
                    >
                      <CheckCircle size={14} />
                      I Can Supply This
                    </Link>
                  </div>
                </StaggerItem>
              ))}
            </StaggerContainer>
          )}
        </div>
      </section>

      {/* ========== HOW IT WORKS ========== */}
      <section className="section-padding">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeIn className="text-center mb-14">
            <h2 className="font-heading text-3xl sm:text-4xl font-bold text-white-off mb-3">
              How It Works
            </h2>
            <p className="text-gray-text max-w-xl mx-auto">
              Simple, transparent, and secure trade process for both buyers and sellers
            </p>
          </FadeIn>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">
            {/* Buyers */}
            <FadeIn direction="left">
              <div className="glass-card rounded-2xl p-8">
                <div className="badge badge-blue mb-6 inline-flex">
                  <Users size={14} />
                  <span>For Global Buyers</span>
                </div>

                <div className="space-y-6">
                  {[
                    { step: '01', title: 'Search Products', desc: 'Browse thousands of verified Indian products and exporters across all major categories.' },
                    { step: '02', title: 'Connect Directly', desc: 'Send inquiries, request samples, and negotiate pricing directly with manufacturers.' },
                    { step: '03', title: 'Trade with Confidence', desc: 'Secure payments, verified suppliers, and AI-powered trade compliance tools.' },
                  ].map((item) => (
                    <div key={item.step} className="flex gap-4">
                      <div className="w-10 h-10 rounded-xl bg-blue-brand/10 border border-blue-brand/20 flex items-center justify-center flex-shrink-0">
                        <span className="text-blue-light font-heading font-bold text-sm">{item.step}</span>
                      </div>
                      <div>
                        <h4 className="font-heading font-semibold text-white-off mb-1">{item.title}</h4>
                        <p className="text-gray-text text-sm leading-relaxed">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </FadeIn>

            {/* Sellers */}
            <FadeIn direction="right">
              <div className="glass-card rounded-2xl p-8">
                <div className="badge badge-saffron mb-6 inline-flex">
                  <Building2 size={14} />
                  <span>For Indian Exporters</span>
                </div>

                <div className="space-y-6">
                  {[
                    { step: '01', title: 'List Your Products', desc: 'Create a verified business profile and showcase your product catalog to global buyers.' },
                    { step: '02', title: 'Get Quality Leads', desc: 'Receive buying requirements matched to your products and export capabilities.' },
                    { step: '03', title: 'Grow Your Exports', desc: 'Use AI tools for HS codes, duty calculation, documentation, and logistics.' },
                  ].map((item) => (
                    <div key={item.step} className="flex gap-4">
                      <div className="w-10 h-10 rounded-xl bg-saffron/10 border border-saffron/20 flex items-center justify-center flex-shrink-0">
                        <span className="text-saffron font-heading font-bold text-sm">{item.step}</span>
                      </div>
                      <div>
                        <h4 className="font-heading font-semibold text-white-off mb-1">{item.title}</h4>
                        <p className="text-gray-text text-sm leading-relaxed">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* ========== CTA ========== */}
      <section className="section-padding bg-navy-light/30 relative overflow-hidden">
        <GlowOrb className="w-[500px] h-[500px] -bottom-40 right-0" color="saffron" />
        <GlowOrb className="w-[400px] h-[400px] -top-20 -left-20" color="blue" />

        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Buyer CTA */}
            <FadeIn direction="left">
              <div className="glass-card rounded-2xl p-8 sm:p-10 text-center">
                <div className="w-16 h-16 rounded-2xl bg-blue-brand/10 border border-blue-brand/20 flex items-center justify-center mx-auto mb-6">
                  <Globe size={32} className="text-blue-light" />
                </div>
                <h3 className="font-heading text-2xl font-bold text-white-off mb-3">
                  Are you a global buyer?
                </h3>
                <p className="text-gray-text text-sm mb-6 leading-relaxed">
                  Source directly from verified Indian manufacturers. Get competitive prices, quality assurance, and seamless trade support.
                </p>
                <Link
                  href="/register/buyer"
                  className="inline-flex items-center gap-2 bg-saffron hover:bg-saffron-light text-white font-semibold rounded-xl px-8 py-3.5 transition-colors btn-glow"
                >
                  Register as Buyer
                  <ArrowRight size={16} />
                </Link>
              </div>
            </FadeIn>

            {/* Seller CTA */}
            <FadeIn direction="right">
              <div className="glass-card rounded-2xl p-8 sm:p-10 text-center">
                <div className="w-16 h-16 rounded-2xl bg-saffron/10 border border-saffron/20 flex items-center justify-center mx-auto mb-6">
                  <TrendingUp size={32} className="text-saffron" />
                </div>
                <h3 className="font-heading text-2xl font-bold text-white-off mb-3">
                  Are you an Indian exporter?
                </h3>
                <p className="text-gray-text text-sm mb-6 leading-relaxed">
                  List your products, reach buyers in 50+ countries, and use AI-powered tools to manage your export business.
                </p>
                <Link
                  href="/register/exporter"
                  className="inline-flex items-center gap-2 border-2 border-saffron text-saffron hover:bg-saffron hover:text-white font-semibold rounded-xl px-8 py-3.5 transition-colors"
                >
                  Register as Exporter
                  <ArrowRight size={16} />
                </Link>
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* ========== Footer ========== */}
      <footer className="border-t border-white/5 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <LogoFull size="small" />
          <p className="text-gray-text text-sm">
            &copy; {new Date().getFullYear()} TradeAI India. All rights reserved.
          </p>
          <div className="flex items-center gap-4 text-sm text-gray-text">
            <Link href="/terms" className="hover:text-white-off transition-colors">Terms</Link>
            <Link href="/privacy" className="hover:text-white-off transition-colors">Privacy</Link>
            <Link href="/contact" className="hover:text-white-off transition-colors">Contact</Link>
          </div>
        </div>
      </footer>

      {/* ========== Inquiry Modal ========== */}
      <AnimatePresence>
        {inquirySupplier && (
          <InquiryModal
            supplier={inquirySupplier}
            onClose={() => setInquirySupplier(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
