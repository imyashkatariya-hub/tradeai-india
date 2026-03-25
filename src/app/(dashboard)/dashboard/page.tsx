'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSession } from 'next-auth/react';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import {
  Search, Tag, FileCheck, ArrowRight, X,
  Calculator, MessageCircle, Eye, ArrowUpRight,
  Users,
  BarChart3 as BarChartIcon, LineChart as LineChartIcon, AreaChart as AreaChartIcon, PieChart as PieChartIcon,
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts';
import {
  mockUser, mockStats, mockActivityData, mockToolUsage,
  mockRecentQueries, mockTradeAlerts,
} from '@/lib/mockData';
import {
  FadeIn, StaggerContainer, StaggerItem, ScrollReveal, HoverScale,
} from '@/components/motion';
import { DataSourceBadge } from '@/components/trust';

// ========== Icon map for stat cards (3D icons) ==========
const statIconMap: Record<string, string> = {
  Search: '/icons/3d/stat-queries.png',
  Tag: '/icons/3d/stat-hscode.png',
  FileCheck: '/icons/3d/stat-docs.png',
  IndianRupee: '/icons/3d/stat-rupee.png',
};

// ========== Icon map for tool icons in recent queries (3D icons) ==========
const toolIconMap: Record<string, string> = {
  Search: '/icons/3d/hs-code.png',
  Calculator: '/icons/3d/duty-calc.png',
  FileCheck: '/icons/3d/doc-checker.png',
  Users: '/icons/3d/buyer-finder.png',
  Ship: '/icons/3d/freight.png',
};

// ========== Animated count-up component ==========
function CountUp({
  value,
  prefix = '',
  suffix = '',
}: {
  value: string | number;
  prefix?: string;
  suffix?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true });
  const [displayValue, setDisplayValue] = useState(0);

  // Parse numeric portion from values like "47/100", "₹34.2L", "23"
  const parsed = useMemo(() => {
    const str = String(value);
    // Handle "47/100" format
    const slashMatch = str.match(/^([₹$]?)(\d+(?:\.\d+)?)(\/\d+)?(.*)$/);
    if (slashMatch) {
      return {
        currencyPrefix: slashMatch[1] || '',
        num: parseFloat(slashMatch[2]),
        remainder: (slashMatch[3] || '') + (slashMatch[4] || ''),
        decimals: slashMatch[2].includes('.') ? slashMatch[2].split('.')[1].length : 0,
      };
    }
    // Handle plain number
    const numMatch = str.match(/(\d+(?:\.\d+)?)/);
    if (numMatch) {
      const beforeNum = str.substring(0, str.indexOf(numMatch[1]));
      const afterNum = str.substring(str.indexOf(numMatch[1]) + numMatch[1].length);
      return {
        currencyPrefix: beforeNum,
        num: parseFloat(numMatch[1]),
        remainder: afterNum,
        decimals: numMatch[1].includes('.') ? numMatch[1].split('.')[1].length : 0,
      };
    }
    return { currencyPrefix: '', num: 0, remainder: str, decimals: 0 };
  }, [value]);

  useEffect(() => {
    if (!isInView) return;

    const duration = 1200;
    const startTime = performance.now();
    const target = parsed.num;

    function animate(currentTime: number) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(eased * target);

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    }

    requestAnimationFrame(animate);
  }, [isInView, parsed.num]);

  return (
    <span ref={ref}>
      {prefix}
      {parsed.currencyPrefix}
      {isInView ? displayValue.toFixed(parsed.decimals) : '0'}
      {parsed.remainder}
      {suffix}
    </span>
  );
}

// ========== Custom Recharts Tooltip ==========
function ChartTooltip({ active, payload, label }: {
  active?: boolean;
  payload?: Array<{ value: number; name: string; color: string }>;
  label?: string;
}) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="bg-white shadow-xl border border-border-light rounded-lg px-4 py-3">
      <p className="text-text-secondary text-xs mb-2">{label}</p>
      {payload.map((entry, index) => (
        <div key={index} className="flex items-center gap-2 text-sm">
          <span
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: entry.color }}
          />
          <span className="text-text-secondary capitalize">{entry.name}:</span>
          <span className="text-text-primary font-medium">{entry.value}</span>
        </div>
      ))}
    </div>
  );
}

// ========== Alert type config ==========
const alertTypeConfig = {
  warning: {
    bg: 'bg-amber-500/8',
    border: 'border-amber-500/20',
    iconColor: 'text-amber-400',
    titleColor: 'text-amber-300',
    iconSrc: '/icons/3d/alert-warning.png',
  },
  info: {
    bg: 'bg-blue-light/8',
    border: 'border-blue-light/20',
    iconColor: 'text-blue-light',
    titleColor: 'text-blue-light',
    iconSrc: '/icons/3d/alert-warning.png',
  },
  tip: {
    bg: 'bg-purple-500/8',
    border: 'border-purple-500/20',
    iconColor: 'text-purple-400',
    titleColor: 'text-purple-300',
    iconSrc: '/icons/3d/quick-tip.png',
  },
};

// ========== Time range filter type ==========
type TimeRange = '7d' | '30d' | '90d' | '1y';
type ActivityChartType = 'area' | 'bar' | 'line';
type ToolChartType = 'pie' | 'bar';

// ========== Container/item variants for framer ==========
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.97 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.5,
      ease: [0.22, 0.61, 0.36, 1] as [number, number, number, number],
    },
  },
};

// ========== BUYER DASHBOARD ==========
function BuyerDashboard({ firstName }: { firstName: string }) {
  const [requirements, setRequirements] = useState<Record<string, unknown>[]>([]);
  const [inquiries, setInquiries] = useState<Record<string, unknown>[]>([]);
  const [savedSuppliers, setSavedSuppliers] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [reqRes, inqRes] = await Promise.all([
          fetch('/api/marketplace/requirements?mine=1'),
          fetch('/api/marketplace/inquiries'),
        ]);
        if (reqRes.ok) {
          const d = await reqRes.json();
          setRequirements(d.requirements || []);
        }
        if (inqRes.ok) {
          const d = await inqRes.json();
          setInquiries(d.inquiries || []);
        }
      } catch {
        // silently fail
      }
      setLoading(false);
    }
    fetchData();
  }, []);

  const stats = [
    { label: 'Requirements Posted', value: requirements.length, icon: FileCheck, color: 'text-blue-light' },
    { label: 'Inquiries Sent', value: inquiries.length, icon: MessageCircle, color: 'text-saffron' },
    { label: 'Saved Suppliers', value: savedSuppliers.length, icon: Users, color: 'text-green-400' },
    { label: 'Responses Received', value: inquiries.filter(i => i.status === 'RESPONDED').length, icon: ArrowUpRight, color: 'text-purple-400' },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Welcome Banner */}
      <FadeIn>
        <div className="dash-card rounded-2xl p-6 md:p-8 relative overflow-hidden">
          <div className="absolute -top-20 -right-20 w-60 h-60 rounded-full blur-3xl pointer-events-none opacity-30"
            style={{ background: 'radial-gradient(circle, rgba(26,94,255,0.2), transparent)' }} />
          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <h1 className="font-heading text-2xl md:text-3xl font-extrabold text-text-primary">
                Welcome back, {firstName}!
              </h1>
              <p className="text-text-secondary text-sm mt-1">
                Find verified Indian exporters and source products directly.
              </p>
              <div className="flex flex-wrap items-center gap-1.5 mt-2">
                <span className="text-[11px] text-text-secondary">Powered by</span>
                {['UN Comtrade', 'CBIC', 'DGFT', 'ICEGATE'].map((s) => (
                  <span key={s} className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium bg-teal/10 text-teal border border-teal/20">{s}</span>
                ))}
              </div>
            </div>
            <div className="flex gap-3">
              <Link href="/marketplace/post-requirement"
                className="bg-saffron hover:bg-saffron-light text-white px-5 py-2.5 rounded-xl text-sm font-medium transition-colors flex items-center gap-2">
                <FileCheck size={16} /> Post Requirement
              </Link>
              <Link href="/marketplace"
                className="bg-gray-50 hover:bg-gray-100 border border-border-light text-text-primary px-5 py-2.5 rounded-xl text-sm font-medium transition-colors flex items-center gap-2">
                <Search size={16} /> Browse Suppliers
              </Link>
            </div>
          </div>
        </div>
      </FadeIn>

      {/* Stats Grid */}
      <motion.div variants={containerVariants} initial="hidden" animate="visible" className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <motion.div key={stat.label} variants={itemVariants} className="dash-card rounded-xl p-5">
              <div className="flex items-center gap-3 mb-3">
                <div className={`w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center ${stat.color}`}>
                  <Icon size={20} />
                </div>
              </div>
              <p className="font-heading text-2xl font-bold text-text-primary">{loading ? '—' : stat.value}</p>
              <p className="text-text-secondary text-xs mt-1">{stat.label}</p>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Two Column Layout */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* My Requirements */}
        <FadeIn>
          <div className="dash-card rounded-2xl p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-heading text-lg font-bold text-text-primary">My Buying Requirements</h2>
              <Link href="/marketplace/post-requirement" className="text-teal text-xs font-medium hover:text-teal-600">
                + Post New
              </Link>
            </div>
            {loading ? (
              <div className="space-y-3">
                {[1,2,3].map(i => <div key={i} className="h-16 bg-gray-50 rounded-xl animate-pulse" />)}
              </div>
            ) : requirements.length === 0 ? (
              <div className="text-center py-8">
                <FileCheck size={32} className="mx-auto text-gray-400 mb-3" />
                <p className="text-text-secondary text-sm mb-3">No requirements posted yet</p>
                <Link href="/marketplace/post-requirement"
                  className="text-teal text-sm font-medium hover:text-teal-600">
                  Post your first requirement →
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {requirements.slice(0, 5).map((req) => (
                  <div key={req.id as string} className="bg-gray-50 border border-border-light rounded-xl p-4">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="text-text-primary text-sm font-medium truncate">{req.product_name as string}</h3>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        req.status === 'ACTIVE' ? 'bg-green-500/10 text-green-400 border border-green-500/20'
                        : 'bg-gray-500/10 text-gray-400 border border-gray-500/20'
                      }`}>{req.status as string}</span>
                    </div>
                    <p className="text-text-secondary text-xs">
                      {req.quantity as number} {req.unit as string} • ${req.target_price as number} {req.currency as string}
                      {req.responses_count ? ` • ${req.responses_count} responses` : ''}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </FadeIn>

        {/* My Inquiries */}
        <FadeIn>
          <div className="dash-card rounded-2xl p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-heading text-lg font-bold text-text-primary">My Inquiries</h2>
              <Link href="/marketplace" className="text-teal text-xs font-medium hover:text-teal-600">
                Find Suppliers →
              </Link>
            </div>
            {loading ? (
              <div className="space-y-3">
                {[1,2,3].map(i => <div key={i} className="h-16 bg-gray-50 rounded-xl animate-pulse" />)}
              </div>
            ) : inquiries.length === 0 ? (
              <div className="text-center py-8">
                <MessageCircle size={32} className="mx-auto text-gray-400 mb-3" />
                <p className="text-text-secondary text-sm mb-3">No inquiries sent yet</p>
                <Link href="/marketplace"
                  className="text-teal text-sm font-medium hover:text-teal-600">
                  Browse suppliers and send inquiries →
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {inquiries.slice(0, 5).map((inq) => (
                  <div key={inq.id as string} className="bg-gray-50 border border-border-light rounded-xl p-4">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="text-text-primary text-sm font-medium truncate">
                        {(inq.product_name as string) || (inq.subject as string) || 'Inquiry'}
                      </h3>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        inq.status === 'RESPONDED' ? 'bg-green-500/10 text-green-400 border border-green-500/20'
                        : inq.status === 'ACCEPTED' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                        : 'bg-saffron/10 text-saffron border border-saffron/20'
                      }`}>{inq.status as string}</span>
                    </div>
                    <p className="text-text-secondary text-xs">
                      To: {inq.seller_company as string || inq.seller_name as string}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </FadeIn>
      </div>

      {/* Quick Actions */}
      <FadeIn>
        <div className="dash-card rounded-2xl p-6">
          <h2 className="font-heading text-lg font-bold text-text-primary mb-5">Quick Actions</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link href="/marketplace" className="bg-gray-50 border border-border-light rounded-xl p-4 hover:bg-gray-100 transition-colors group">
              <Search size={20} className="text-saffron mb-2" />
              <h3 className="text-text-primary text-sm font-medium mb-1">Search Suppliers</h3>
              <p className="text-text-secondary text-xs">Browse 10,000+ verified Indian exporters</p>
            </Link>
            <Link href="/marketplace/products" className="bg-gray-50 border border-border-light rounded-xl p-4 hover:bg-gray-100 transition-colors group">
              <Tag size={20} className="text-blue-light mb-2" />
              <h3 className="text-text-primary text-sm font-medium mb-1">Browse Products</h3>
              <p className="text-text-secondary text-xs">Explore 20,000+ products across categories</p>
            </Link>
            <Link href="/marketplace/post-requirement" className="bg-gray-50 border border-border-light rounded-xl p-4 hover:bg-gray-100 transition-colors group">
              <FileCheck size={20} className="text-green-400 mb-2" />
              <h3 className="text-text-primary text-sm font-medium mb-1">Post Requirement</h3>
              <p className="text-text-secondary text-xs">Let exporters come to you with offers</p>
            </Link>
            <Link href="/marketplace/buying-requirements" className="bg-gray-50 border border-border-light rounded-xl p-4 hover:bg-gray-100 transition-colors group">
              <BarChartIcon size={20} className="text-purple-400 mb-2" />
              <h3 className="text-text-primary text-sm font-medium mb-1">All Requirements</h3>
              <p className="text-text-secondary text-xs">View all active buying requirements</p>
            </Link>
          </div>
        </div>
      </FadeIn>
    </div>
  );
}

// ========== MAIN DASHBOARD PAGE ==========
export default function DashboardPage() {
  const { data: session } = useSession();
  const user = session?.user as Record<string, unknown> | undefined;
  const firstName = (user?.name as string)?.split(' ')[0] || 'Trader';

  const [timeRange, setTimeRange] = useState<TimeRange>('30d');
  const [activityChartType, setActivityChartType] = useState<ActivityChartType>('area');
  const [toolChartType, setToolChartType] = useState<ToolChartType>('pie');
  const [dismissedAlerts, setDismissedAlerts] = useState<string[]>([]);

  // Quick action inputs
  const [classifyInput, setClassifyInput] = useState('');
  const [dutyInput, setDutyInput] = useState('');
  const [guideInput, setGuideInput] = useState('');

  // Filter activity data based on selected time range
  const filteredActivityData = useMemo(() => {
    const sliceMap: Record<TimeRange, number> = {
      '7d': 7,
      '30d': 30,
      '90d': 30, // we only have 30 days of mock data
      '1y': 30,
    };
    const count = sliceMap[timeRange];
    return mockActivityData.slice(-count);
  }, [timeRange]);

  const visibleAlerts = mockTradeAlerts.filter(
    (alert) => !dismissedAlerts.includes(alert.id)
  );

  const userPlan = ((user?.subscriptionTier as string) || mockUser.plan).toUpperCase();
  const queriesRemaining = mockUser.queriesLimit - mockUser.queriesUsed;
  const userType = (user?.userType as string) || 'indian_exporter';

  // ========== BUYER DASHBOARD ==========
  if (userType === 'global_buyer') {
    return <BuyerDashboard firstName={firstName} />;
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* ========== ROW 1: Welcome Banner ========== */}
      <FadeIn>
        <div className="dash-card rounded-2xl p-6 md:p-8 relative overflow-hidden">
          {/* Subtle gradient orb background */}
          <div
            className="absolute -top-20 -right-20 w-60 h-60 rounded-full blur-3xl pointer-events-none opacity-30"
            style={{ background: 'radial-gradient(circle, rgba(255,111,0,0.2), transparent)' }}
          />
          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <h1 className="font-heading text-2xl md:text-3xl font-extrabold text-text-primary">
                Namaste, {firstName}! <span className="inline-block">&#x1F44B;</span>
              </h1>
              <p className="text-text-secondary mt-2 text-sm md:text-base">
                Your trade dashboard is ready. You have{' '}
                <span className="text-teal font-semibold">{queriesRemaining} queries</span>{' '}
                remaining this month.
              </p>
            </div>
            {userPlan !== 'PRO' && userPlan !== 'ENTERPRISE' && (
              <motion.div whileHover={{ scale: 1.03, y: -1 }} whileTap={{ scale: 0.97 }}>
                <Link
                  href="/pricing"
                  className="bg-gradient-to-br from-saffron to-saffron-light text-white px-5 py-2.5 rounded-xl font-semibold text-sm flex items-center gap-2 shadow-lg shadow-saffron/25 btn-glow whitespace-nowrap"
                >
                  Upgrade to Pro <ArrowUpRight size={16} />
                </Link>
              </motion.div>
            )}
          </div>
        </div>
      </FadeIn>

      {/* ========== ROW 2: Stats Cards ========== */}
      <StaggerContainer className="grid grid-cols-2 md:grid-cols-4 gap-4" staggerDelay={0.1}>
        {mockStats.map((stat) => {
          const iconSrc = statIconMap[stat.icon] || '/icons/3d/stat-queries.png';
          return (
            <StaggerItem key={stat.label}>
              <Link href={stat.href} className="block h-full">
                <HoverScale>
                  <div
                    className="dash-card rounded-xl p-5 h-full relative overflow-hidden card-shine"
                    style={{
                      background: `linear-gradient(135deg, ${stat.bgColor}, rgba(248,250,252,0.8))`,
                    }}
                  >
                    {/* Icon top-right */}
                    <div className="absolute top-4 right-4">
                      <Image src={iconSrc} alt={stat.label} width={36} height={36} className="drop-shadow-sm" />
                    </div>

                    {/* Label */}
                    <p className="text-text-secondary text-xs font-medium mb-2 uppercase tracking-wide">
                      {stat.label}
                    </p>

                    {/* Animated value */}
                    <p className="font-heading text-2xl md:text-3xl font-bold text-text-primary mb-1">
                      <CountUp value={stat.value} />
                    </p>

                    {/* Sub-label */}
                    <p className="text-text-secondary text-xs">{stat.subLabel}</p>
                  </div>
                </HoverScale>
              </Link>
            </StaggerItem>
          );
        })}
      </StaggerContainer>

      {/* ========== ROW 3: Charts - Two Column Layout ========== */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* LEFT: Trade Activity Chart (60%) */}
        <ScrollReveal className="lg:col-span-3">
          <div className="dash-card rounded-2xl p-6 h-full">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
              <h2 className="font-heading font-bold text-lg text-text-primary">
                Your Trade Activity
              </h2>
              <div className="flex items-center gap-2">
                {/* Chart type switcher */}
                <div className="flex items-center bg-gray-50 rounded-lg p-0.5">
                  {(
                    [
                      { key: 'area', Icon: AreaChartIcon, title: 'Area Chart' },
                      { key: 'bar', Icon: BarChartIcon, title: 'Bar Chart' },
                      { key: 'line', Icon: LineChartIcon, title: 'Line Chart' },
                    ] as { key: ActivityChartType; Icon: React.ComponentType<{ size?: number; className?: string }>; title: string }[]
                  ).map((opt) => (
                    <button
                      key={opt.key}
                      onClick={() => setActivityChartType(opt.key)}
                      title={opt.title}
                      className={`p-1.5 rounded-md transition-all ${
                        activityChartType === opt.key
                          ? 'bg-teal/10 text-teal border border-teal/20'
                          : 'text-text-secondary hover:text-teal hover:bg-gray-50'
                      }`}
                    >
                      <opt.Icon size={14} />
                    </button>
                  ))}
                </div>
                {/* Time range filter */}
                <div className="flex items-center bg-gray-50 rounded-lg p-0.5">
                  {(
                    [
                      { key: '7d', label: '7 Days' },
                      { key: '30d', label: '30 Days' },
                      { key: '90d', label: '90 Days' },
                      { key: '1y', label: '1 Year' },
                    ] as { key: TimeRange; label: string }[]
                  ).map((tab) => (
                    <button
                      key={tab.key}
                      onClick={() => setTimeRange(tab.key)}
                      className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                        timeRange === tab.key
                          ? 'bg-teal/10 text-teal border border-teal/20'
                          : 'text-text-secondary hover:text-teal hover:bg-gray-50'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {filteredActivityData.length === 0 ? (
              <div className="flex items-center justify-center h-64 text-text-secondary text-sm">
                No activity data for this period.
              </div>
            ) : (
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  {activityChartType === 'bar' ? (
                    <BarChart data={filteredActivityData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.06)" vertical={false} />
                      <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} interval="preserveStartEnd" />
                      <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} allowDecimals={false} />
                      <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(0,0,0,0.04)' }} />
                      <Bar dataKey="imports" fill="#2E75B6" radius={[4, 4, 0, 0]} animationDuration={1200} animationEasing="ease-out" />
                      <Bar dataKey="exports" fill="#FF6B35" radius={[4, 4, 0, 0]} animationDuration={1200} animationEasing="ease-out" />
                    </BarChart>
                  ) : activityChartType === 'line' ? (
                    <LineChart data={filteredActivityData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.06)" vertical={false} />
                      <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} interval="preserveStartEnd" />
                      <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} allowDecimals={false} />
                      <Tooltip content={<ChartTooltip />} cursor={{ stroke: 'rgba(0,0,0,0.1)' }} />
                      <Line type="monotone" dataKey="imports" stroke="#2E75B6" strokeWidth={2.5} dot={{ fill: '#2E75B6', r: 3, strokeWidth: 0 }} activeDot={{ r: 5, strokeWidth: 0 }} animationDuration={1500} animationEasing="ease-out" />
                      <Line type="monotone" dataKey="exports" stroke="#FF6B35" strokeWidth={2.5} dot={{ fill: '#FF6B35', r: 3, strokeWidth: 0 }} activeDot={{ r: 5, strokeWidth: 0 }} animationDuration={1500} animationEasing="ease-out" />
                    </LineChart>
                  ) : (
                    <AreaChart data={filteredActivityData}>
                      <defs>
                        <linearGradient id="importGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#2E75B6" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#2E75B6" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="exportGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#FF6B35" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#FF6B35" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.06)" vertical={false} />
                      <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} interval="preserveStartEnd" />
                      <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} allowDecimals={false} />
                      <Tooltip content={<ChartTooltip />} cursor={{ stroke: 'rgba(0,0,0,0.1)' }} />
                      <Area type="monotone" dataKey="imports" stroke="#2E75B6" strokeWidth={2} fill="url(#importGradient)" animationDuration={1500} animationEasing="ease-out" />
                      <Area type="monotone" dataKey="exports" stroke="#FF6B35" strokeWidth={2} fill="url(#exportGradient)" animationDuration={1500} animationEasing="ease-out" />
                    </AreaChart>
                  )}
                </ResponsiveContainer>
              </div>
            )}

            {/* Chart legend */}
            <div className="flex items-center gap-6 mt-4">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: '#2E75B6' }} />
                <span className="text-text-secondary text-xs">Imports</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: '#FF6B35' }} />
                <span className="text-text-secondary text-xs">Exports</span>
              </div>
            </div>
          </div>
        </ScrollReveal>

        {/* RIGHT: Tool Usage Pie Chart (40%) */}
        <ScrollReveal className="lg:col-span-2" delay={0.15}>
          <div className="dash-card rounded-2xl p-6 h-full">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-heading font-bold text-lg text-text-primary">
                Most Used Tools
              </h2>
              {/* Chart type switcher */}
              <div className="flex items-center bg-gray-50 rounded-lg p-0.5">
                <button
                  onClick={() => setToolChartType('pie')}
                  title="Pie Chart"
                  className={`p-1.5 rounded-md transition-all ${
                    toolChartType === 'pie'
                      ? 'bg-teal/10 text-teal border border-teal/20'
                      : 'text-text-secondary hover:text-teal hover:bg-gray-50'
                  }`}
                >
                  <PieChartIcon size={14} />
                </button>
                <button
                  onClick={() => setToolChartType('bar')}
                  title="Bar Chart"
                  className={`p-1.5 rounded-md transition-all ${
                    toolChartType === 'bar'
                      ? 'bg-teal/10 text-teal border border-teal/20'
                      : 'text-text-secondary hover:text-teal hover:bg-gray-50'
                  }`}
                >
                  <BarChartIcon size={14} />
                </button>
              </div>
            </div>

            {toolChartType === 'pie' ? (
              <>
                <div className="h-52 mb-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={mockToolUsage}
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={85}
                        paddingAngle={3}
                        dataKey="value"
                        animationDuration={1200}
                        animationEasing="ease-out"
                      >
                        {mockToolUsage.map((entry, index) => (
                          <Cell key={index} fill={entry.color} stroke="transparent" />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          background: '#ffffff',
                          border: '1px solid #e2e8f0',
                          borderRadius: '8px',
                          color: '#1a202c',
                          fontSize: '12px',
                          boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                        }}
                        itemStyle={{ color: '#1a202c' }}
                        formatter={(val) => [`${val}%`, 'Usage']}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                {/* Custom legend */}
                <div className="space-y-2.5">
                  {mockToolUsage.map((tool) => (
                    <div key={tool.name} className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="w-3 h-3 rounded-sm flex-shrink-0"
                          style={{ backgroundColor: tool.color }}
                        />
                        <span className="text-text-secondary text-sm">{tool.name}</span>
                      </div>
                      <span className="text-text-primary text-sm font-medium">{tool.value}%</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={mockToolUsage} layout="vertical" margin={{ left: 10, right: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.06)" horizontal={false} />
                    <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} unit="%" />
                    <YAxis type="category" dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} width={95} />
                    <Tooltip
                      contentStyle={{
                        background: '#ffffff',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        color: '#1a202c',
                        fontSize: '12px',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                      }}
                      itemStyle={{ color: '#1a202c' }}
                      formatter={(val) => [`${val}%`, 'Usage']}
                    />
                    <Bar dataKey="value" radius={[0, 6, 6, 0]} animationDuration={1200} animationEasing="ease-out">
                      {mockToolUsage.map((entry, index) => (
                        <Cell key={index} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </ScrollReveal>
      </div>

      {/* ========== ROW 4: Recent Activity Table ========== */}
      <ScrollReveal>
        <div className="dash-card rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-heading font-bold text-lg text-text-primary">
              Recent Queries
            </h2>
            <Link
              href="/dashboard/activity"
              className="text-teal text-sm font-medium hover:text-teal-600 transition-colors flex items-center gap-1"
            >
              View All Activity <ArrowRight size={14} />
            </Link>
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border-light">
                  <th className="text-left text-text-secondary text-xs font-medium uppercase tracking-wider pb-3 pr-4">
                    Tool
                  </th>
                  <th className="text-left text-text-secondary text-xs font-medium uppercase tracking-wider pb-3 pr-4">
                    Query
                  </th>
                  <th className="text-left text-text-secondary text-xs font-medium uppercase tracking-wider pb-3 pr-4">
                    Result
                  </th>
                  <th className="text-left text-text-secondary text-xs font-medium uppercase tracking-wider pb-3 pr-4">
                    Confidence
                  </th>
                  <th className="text-left text-text-secondary text-xs font-medium uppercase tracking-wider pb-3 pr-4">
                    Date
                  </th>
                  <th className="text-right text-text-secondary text-xs font-medium uppercase tracking-wider pb-3">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {mockRecentQueries.map((query, index) => {
                  const toolIconSrc = toolIconMap[query.toolIcon] || '/icons/3d/hs-code.png';
                  const confidenceColor =
                    query.confidenceLevel === 'HIGH'
                      ? 'text-green-light bg-green-light/10 border-green-light/20'
                      : query.confidenceLevel === 'MEDIUM'
                      ? 'text-amber-400 bg-amber-400/10 border-amber-400/20'
                      : 'text-red-400 bg-red-400/10 border-red-400/20';

                  return (
                    <motion.tr
                      key={query.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05, duration: 0.3 }}
                      className="border-b border-border-light last:border-0 hover:bg-gray-100 transition-colors"
                    >
                      <td className="py-3.5 pr-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-lg bg-gray-50 flex items-center justify-center">
                            <Image src={toolIconSrc} alt={query.tool} width={24} height={24} />
                          </div>
                          <span className="text-text-primary text-sm font-medium">
                            {query.tool}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 pr-4">
                        <span className="text-text-secondary text-sm max-w-[200px] truncate block">
                          {query.query}
                        </span>
                      </td>
                      <td className="py-3.5 pr-4">
                        <span className="text-text-primary text-sm font-mono">
                          {query.result}
                        </span>
                      </td>
                      <td className="py-3.5 pr-4">
                        {query.confidence > 0 ? (
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${confidenceColor}`}
                          >
                            {query.confidenceLevel}
                          </span>
                        ) : (
                          <span className="text-text-secondary text-xs">--</span>
                        )}
                      </td>
                      <td className="py-3.5 pr-4">
                        <span className="text-text-secondary text-sm">{query.relativeTime}</span>
                      </td>
                      <td className="py-3.5 text-right">
                        <button className="text-blue-light hover:text-teal text-sm font-medium flex items-center gap-1 ml-auto transition-colors">
                          <Eye size={14} /> View
                        </button>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List */}
          <div className="md:hidden space-y-3">
            {mockRecentQueries.map((query, index) => {
              const toolIconSrc = toolIconMap[query.toolIcon] || '/icons/3d/hs-code.png';
              const confidenceColor =
                query.confidenceLevel === 'HIGH'
                  ? 'text-green-light bg-green-light/10 border-green-light/20'
                  : query.confidenceLevel === 'MEDIUM'
                  ? 'text-amber-400 bg-amber-400/10 border-amber-400/20'
                  : 'text-red-400 bg-red-400/10 border-red-400/20';

              return (
                <motion.div
                  key={query.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.08, duration: 0.4 }}
                  className="bg-gray-50 rounded-xl p-4 border border-border-light"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-gray-50 flex items-center justify-center">
                        <Image src={toolIconSrc} alt={query.tool} width={24} height={24} />
                      </div>
                      <span className="text-text-primary text-sm font-medium">
                        {query.tool}
                      </span>
                    </div>
                    <span className="text-text-secondary text-xs">{query.relativeTime}</span>
                  </div>

                  <p className="text-text-secondary text-sm mb-2">{query.query}</p>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-text-primary text-sm font-mono">{query.result}</span>
                      {query.confidence > 0 && (
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${confidenceColor}`}
                        >
                          {query.confidenceLevel}
                        </span>
                      )}
                    </div>
                    <button className="text-blue-light text-sm font-medium flex items-center gap-1">
                      <Eye size={14} /> View
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </ScrollReveal>

      {/* ========== ROW 5: Quick Actions Grid ========== */}
      <ScrollReveal>
        <StaggerContainer className="grid grid-cols-1 md:grid-cols-3 gap-4" staggerDelay={0.1}>
          {/* Classify a Product */}
          <StaggerItem>
            <div className="dash-card rounded-2xl p-6 h-full">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-blue-light/10 flex items-center justify-center">
                  <Image src="/icons/3d/hs-code.png" alt="HS Code" width={28} height={28} className="object-contain" />
                </div>
                <h3 className="font-heading font-bold text-text-primary">Classify a Product</h3>
              </div>
              <p className="text-text-secondary text-sm mb-4">
                Enter a product description to find the correct ITC-HS code instantly.
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={classifyInput}
                  onChange={(e) => setClassifyInput(e.target.value)}
                  placeholder="e.g., Cotton t-shirts"
                  className="flex-1 bg-gray-50 border border-border-light rounded-lg px-3 py-2 text-sm text-text-primary placeholder:text-gray-400 focus:outline-none focus:border-blue-light/40 input-glow transition-all"
                />
                <Link
                  href={`/tools/hs-code${classifyInput ? `?q=${encodeURIComponent(classifyInput)}` : ''}`}
                  className="bg-blue-light/15 hover:bg-blue-light/25 text-blue-light px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 whitespace-nowrap"
                >
                  Classify <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </StaggerItem>

          {/* Calculate Duty */}
          <StaggerItem>
            <div className="dash-card rounded-2xl p-6 h-full">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-saffron/10 flex items-center justify-center">
                  <Image src="/icons/3d/duty-calc.png" alt="Duty Calculator" width={28} height={28} className="object-contain" />
                </div>
                <h3 className="font-heading font-bold text-text-primary">Calculate Duty</h3>
              </div>
              <p className="text-text-secondary text-sm mb-4">
                Enter an HS code to calculate customs duties, IGST, and total landed cost.
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={dutyInput}
                  onChange={(e) => setDutyInput(e.target.value)}
                  placeholder="e.g., 8517.12"
                  className="flex-1 bg-gray-50 border border-border-light rounded-lg px-3 py-2 text-sm text-text-primary placeholder:text-gray-400 focus:outline-none focus:border-saffron/40 input-glow transition-all"
                />
                <Link
                  href={`/tools/duty-calculator${dutyInput ? `?hs=${encodeURIComponent(dutyInput)}` : ''}`}
                  className="bg-saffron/15 hover:bg-saffron/25 text-saffron px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 whitespace-nowrap"
                >
                  Calculate <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </StaggerItem>

          {/* Ask TradeGuide */}
          <StaggerItem>
            <div className="dash-card rounded-2xl p-6 h-full">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-green-light/10 flex items-center justify-center">
                  <Image src="/icons/3d/tradeguide-bot.png" alt="TradeGuide" width={28} height={28} className="object-contain" />
                </div>
                <h3 className="font-heading font-bold text-text-primary">Ask TradeGuide</h3>
              </div>
              <p className="text-text-secondary text-sm mb-4">
                Ask anything about Indian trade - procedures, regulations, documentation, and more.
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={guideInput}
                  onChange={(e) => setGuideInput(e.target.value)}
                  placeholder="e.g., How to export spices?"
                  className="flex-1 bg-gray-50 border border-border-light rounded-lg px-3 py-2 text-sm text-text-primary placeholder:text-gray-400 focus:outline-none focus:border-green-light/40 input-glow transition-all"
                />
                <Link
                  href={`/tradeguide${guideInput ? `?q=${encodeURIComponent(guideInput)}` : ''}`}
                  className="bg-green-light/15 hover:bg-green-light/25 text-green-light px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 whitespace-nowrap"
                >
                  Ask <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </StaggerItem>
        </StaggerContainer>
      </ScrollReveal>

      {/* ========== ROW 6: Trade Alerts ========== */}
      <ScrollReveal>
        <div className="space-y-4">
          <h2 className="font-heading font-bold text-lg text-text-primary">Trade Alerts</h2>

          <AnimatePresence mode="popLayout">
            {visibleAlerts.map((alert, index) => {
              const config = alertTypeConfig[alert.type];

              return (
                <motion.div
                  key={alert.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -100, height: 0, marginBottom: 0, paddingTop: 0, paddingBottom: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  layout
                  className={`dash-card rounded-xl p-4 md:p-5 border ${config.border} ${config.bg} relative overflow-hidden`}
                >
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 mt-0.5">
                      <Image src={config.iconSrc} alt={alert.type} width={24} height={24} className="drop-shadow-sm" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className={`font-medium text-sm ${config.titleColor}`}>
                        {alert.title}
                      </h3>
                      <p className="text-text-secondary text-sm mt-1 leading-relaxed">
                        {alert.description}
                      </p>
                      <p className="text-gray-400 text-xs mt-2">{alert.date}</p>
                    </div>
                    <button
                      onClick={() =>
                        setDismissedAlerts((prev) => [...prev, alert.id])
                      }
                      className="text-text-secondary hover:text-teal p-1 rounded-lg hover:bg-gray-50 transition-colors flex-shrink-0"
                      aria-label="Dismiss alert"
                    >
                      <X size={16} />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>

          {visibleAlerts.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="dash-card rounded-xl p-6 text-center"
            >
              <p className="text-text-secondary text-sm">No active trade alerts. You are all caught up!</p>
            </motion.div>
          )}
        </div>
      </ScrollReveal>
    </div>
  );
}
