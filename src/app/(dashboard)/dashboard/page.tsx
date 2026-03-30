'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import {
  Search, TrendingUp, ShieldCheck, IndianRupee,
  ChevronDown, ArrowUpRight, ArrowDownRight,
  Calculator, FileCheck, Users, Package,
  BarChart3, MessageSquare, Zap,
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts';
import { useDashboardData, type DashPeriod } from '@/lib/useDashboardData';

// ─── DESIGN TOKENS ────────────────────────────────────────────────────────────
const C = {
  teal:    '#1ABC9C', tealDark: '#16A085',
  blue:    '#2563EB', blueAcc:  '#4361EE',
  saffron: '#FF6F00', orange:   '#F59E0B', amber: '#d97706',
  red:     '#EF4444', redDark:  '#dc2626',
  green:   '#10B981', greenDark:'#16a34a',
  purple:  '#8B5CF6',
  border:  '#E5E7EB', bg: '#F5F6FA',
  surface: '#FFFFFF', textP: '#1E293B', textS: '#64748B',
};

const PIE_COLORS = [C.teal, C.blue, C.saffron, C.purple, '#94A3B8'];
const PERIODS: DashPeriod[] = ['This Month', 'Last 3 Months', 'This Year'];
type ChartType = 'bar' | 'line' | 'area';

// ─── STATIC MOCK DATA (not period-dependent) ──────────────────────────────────

const RECENT_QUERIES = [
  { tool: 'HS Classifier',     query: 'Basmati rice export UAE',      hs: '1006.30', conf: 96,  duty: null,   status: 'Completed', date: '30 Mar' },
  { tool: 'Duty Calculator',   query: 'Mobile phones import',         hs: '8517.12', conf: 94,  duty: 342800, status: 'Completed', date: '30 Mar' },
  { tool: 'Doc Checker',       query: 'Invoice validation cotton',    hs: '—',       conf: 78,  duty: null,   status: 'Warning',   date: '29 Mar' },
  { tool: 'HS Classifier',     query: 'Cotton garments to UK',        hs: '6109.10', conf: 89,  duty: null,   status: 'Completed', date: '29 Mar' },
  { tool: 'Buyer Finder',      query: 'Spices Germany market',        hs: '—',       conf: 92,  duty: null,   status: 'Completed', date: '28 Mar' },
  { tool: 'Duty Calculator',   query: 'Laptop import USA',            hs: '8471.30', conf: 91,  duty: 189450, status: 'Completed', date: '28 Mar' },
  { tool: 'Sanctions Checker', query: 'UAE buyer screening',          hs: '—',       conf: 100, duty: null,   status: 'Clear',     date: '27 Mar' },
  { tool: 'Landed Cost',       query: 'Auto parts from China',        hs: '8708.99', conf: 87,  duty: 723600, status: 'Completed', date: '27 Mar' },
];

const LIVE_FEED = [
  { bg: C.blueAcc, initial: 'HS', tool: 'HS Classifier',    query: 'Basmati rice export UAE',    conf: 96,  time: '2m ago'  },
  { bg: C.green,   initial: 'DC', tool: 'Duty Calculator',   query: 'Mobile phones HS 8517.12',   conf: 94,  time: '5m ago'  },
  { bg: C.amber,   initial: 'DK', tool: 'Doc Checker',       query: 'Invoice validation cotton',  conf: 78,  time: '12m ago' },
  { bg: C.blueAcc, initial: 'HS', tool: 'HS Classifier',     query: 'Pharmaceutical bulk drugs',  conf: 91,  time: '18m ago' },
  { bg: C.saffron, initial: 'BF', tool: 'Buyer Finder',      query: 'Cotton textile Germany',     conf: 83,  time: '31m ago' },
];

const TRADEGUIDE_CHATS = [
  { title: 'Cotton shirts export Germany', msgs: 12, stage: 'Shipping Bill',    sc: C.blue   },
  { title: 'Rice import from Vietnam',     msgs: 8,  stage: 'Duty Calculation', sc: C.amber  },
  { title: 'Pharma export USA compliance', msgs: 15, stage: 'Documentation',    sc: C.green  },
  { title: 'Spices to UAE — CEPA benefit', msgs: 6,  stage: 'FTA Certificate',  sc: C.purple },
];

const COMPLIANCE_ALERTS = [
  { color: C.red,   icon: '🔴', text: '3 documents expiring this week' },
  { color: C.amber, icon: '🟡', text: 'FTA certificate renewal due Apr 15' },
  { color: C.green, icon: '🟢', text: 'All sanctions checks clear' },
];

// ─── HELPERS ──────────────────────────────────────────────────────────────────

const fmtINR = (n: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

const fmtShort = (n: number) => {
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(2)}Cr`;
  if (n >= 100000)   return `₹${(n / 100000).toFixed(1)}L`;
  if (n >= 1000)     return `₹${(n / 1000).toFixed(0)}K`;
  return `₹${n}`;
};

const confColor = (c: number) =>
  c >= 85 ? C.green : c >= 60 ? C.amber : C.red;

const confBg = (c: number) =>
  c >= 85 ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
  : c >= 60 ? 'bg-amber-50 text-amber-700 border-amber-200'
  : 'bg-red-50 text-red-600 border-red-200';

// ─── SUB-COMPONENTS ───────────────────────────────────────────────────────────

function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse bg-gray-200 rounded ${className}`} />;
}

function SkeletonCard() {
  return (
    <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
      <Skeleton className="h-3 w-24 mb-3" />
      <Skeleton className="h-8 w-32 mb-2" />
      <Skeleton className="h-3 w-20" />
    </div>
  );
}

function SkeletonChart({ height = 220 }: { height?: number }) {
  return (
    <div className="animate-pulse" style={{ height }}>
      <div className="flex items-end gap-3 h-full">
        {[60, 80, 45, 95, 70, 55, 85].map((h, i) => (
          <div key={i} className="flex-1 bg-gray-200 rounded-t" style={{ height: `${h}%` }} />
        ))}
      </div>
    </div>
  );
}

function EmptyState({ label = 'No data for this period' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-10 text-center">
      <BarChart3 size={32} className="text-gray-300 mb-3" />
      <p className="text-sm font-medium text-gray-500">{label}</p>
      <p className="text-xs text-gray-400 mt-1">Try a different date range</p>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    Completed: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    Warning:   'bg-amber-50 text-amber-700 border border-amber-200',
    Clear:     'bg-blue-50 text-blue-600 border border-blue-200',
    Failed:    'bg-red-50 text-red-600 border border-red-200',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${map[status] ?? 'bg-gray-100 text-gray-600'}`}>
      {status}
    </span>
  );
}

interface KpiCardProps {
  label: string;
  value: React.ReactNode;
  sub: string;
  trendValue?: number;
  trendLabel: string;
  accentColor: string;
  icon: React.ReactNode;
  loading?: boolean;
}

function KpiCard({ label, value, sub, trendValue, trendLabel, accentColor, icon, loading }: KpiCardProps) {
  if (loading) return <SkeletonCard />;
  const up = trendValue === undefined || trendValue >= 0;
  return (
    <div
      className="bg-white rounded-xl p-5 flex flex-col gap-3 border border-gray-100 shadow-sm"
      style={{ borderLeftColor: accentColor, borderLeftWidth: 4 }}
    >
      <div className="flex items-start justify-between">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide truncate" style={{ color: C.textS }}>{label}</p>
          <p className="text-2xl font-bold mt-1 truncate" style={{ color: C.textP, fontFamily: 'var(--font-heading)' }}>{value}</p>
          <p className="text-xs mt-0.5" style={{ color: C.textS }}>{sub}</p>
        </div>
        <div className="w-10 h-10 flex-shrink-0 rounded-lg flex items-center justify-center ml-2" style={{ background: `${accentColor}18` }}>
          {icon}
        </div>
      </div>
      <div className="flex items-center gap-1.5">
        {trendValue !== undefined
          ? up
            ? <ArrowUpRight size={13} style={{ color: C.green }} />
            : <ArrowDownRight size={13} style={{ color: C.red }} />
          : null}
        {trendValue !== undefined && (
          <span className="text-xs font-semibold" style={{ color: up ? C.green : C.red }}>
            {up ? '+' : ''}{trendValue.toFixed(1)}%
          </span>
        )}
        <span className="text-xs" style={{ color: C.textS }}>{trendLabel}</span>
      </div>
    </div>
  );
}

function SectionCard({
  title, children, className = '', action,
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
  action?: React.ReactNode;
}) {
  return (
    <div
      className={`bg-white rounded-xl border border-gray-100 shadow-sm ${className}`}
    >
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
        <h2 className="text-sm font-semibold" style={{ color: C.textP, fontFamily: 'var(--font-heading)' }}>{title}</h2>
        {action}
      </div>
      <div className="p-5">{children}</div>
    </div>
  );
}

function ChartToggle({ value, onChange }: { value: ChartType; onChange: (t: ChartType) => void }) {
  return (
    <div className="flex gap-1">
      {(['bar', 'line', 'area'] as ChartType[]).map(t => (
        <button
          key={t}
          onClick={() => onChange(t)}
          className={`px-2 py-1 text-xs rounded font-medium transition-colors ${
            value === t
              ? 'text-white'
              : 'border border-gray-200 text-gray-500 hover:bg-gray-50'
          }`}
          style={value === t ? { background: C.blue } : undefined}
        >
          {t.charAt(0).toUpperCase() + t.slice(1)}
        </button>
      ))}
    </div>
  );
}

function CustomTooltip({ active, payload, label }: {
  active?: boolean;
  payload?: { name: string; value: number; color: string }[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div
      className="bg-white rounded-lg px-3 py-2 text-xs shadow-md"
      style={{ border: '1px solid #f3f4f6', borderRadius: 8 }}
    >
      <p className="font-semibold mb-1" style={{ color: C.textP }}>{label}</p>
      {payload.map(p => (
        <div key={p.name} className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full inline-block" style={{ background: p.color }} />
          <span style={{ color: C.textS }}>{p.name}:</span>
          <span className="font-medium ml-1" style={{ color: C.textP }}>
            {typeof p.value === 'number' && p.value > 10000 ? fmtShort(p.value) : p.value}
          </span>
        </div>
      ))}
    </div>
  );
}

// ─── MAIN PAGE ────────────────────────────────────────────────────────────────

export default function DashboardPage() {
  const { data: session } = useSession();
  const [period, setPeriod] = useState<DashPeriod>('This Month');
  const [periodOpen, setPeriodOpen] = useState(false);
  const [queryChartType, setQueryChartType] = useState<ChartType>('bar');
  const [dutyChartMode, setDutyChartMode] = useState<'bar' | 'pie' | 'area'>('bar');
  const periodRef = useRef<HTMLDivElement>(null);

  const { data, loading } = useDashboardData(period);

  // Close period dropdown on outside click (BUG #13 fix)
  useEffect(() => {
    if (!periodOpen) return;
    function handler(e: MouseEvent) {
      if (periodRef.current && !periodRef.current.contains(e.target as Node)) {
        setPeriodOpen(false);
      }
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [periodOpen]);

  const userName = session?.user?.name?.split(' ')[0] ?? 'Trader';
  const maxTool = useMemo(() => Math.max(...data.topTools.map(t => t.count), 1), [data.topTools]);

  return (
    <div className="min-h-screen" style={{ background: C.bg }}>

      {/* ── Page Sub-header (period selector, not duplicating layout nav) ── */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-6 pt-6 pb-2">
        <div>
          <h1 className="text-xl font-bold" style={{ color: C.textP, fontFamily: 'var(--font-heading)' }}>
            Dashboard
          </h1>
          <p className="text-xs mt-0.5" style={{ color: C.textS }}>
            Welcome back, {userName} — here&apos;s your trade activity overview
          </p>
        </div>

        {/* Period selector */}
        <div className="relative" ref={periodRef}>
          <button
            onClick={() => setPeriodOpen(o => !o)}
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-gray-50 bg-white"
            style={{ border: `1px solid ${C.border}`, color: C.textP }}
          >
            <BarChart3 size={14} style={{ color: C.teal }} />
            {period}
            <ChevronDown size={13} style={{ color: C.textS }} />
          </button>
          {periodOpen && (
            <div
              className="absolute right-0 top-full mt-1 w-44 rounded-xl overflow-hidden z-30 bg-white"
              style={{ border: `1px solid ${C.border}`, boxShadow: '0 8px 24px rgba(0,0,0,0.1)' }}
            >
              {PERIODS.map(p => (
                <button
                  key={p}
                  onClick={() => { setPeriod(p); setPeriodOpen(false); }}
                  className="w-full text-left px-4 py-2.5 text-sm transition-colors hover:bg-gray-50"
                  style={{ color: p === period ? C.teal : C.textP, fontWeight: p === period ? 600 : 400 }}
                >
                  {p}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="p-6 space-y-5">

        {/* ── ROW 1: KPI Cards ── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard
            label="Total Queries"
            value={data.kpi.queries.toLocaleString('en-IN')}
            sub="queries processed"
            trendValue={data.kpi.queriesChange}
            trendLabel="vs last period"
            accentColor={C.blueAcc}
            icon={<Search size={20} style={{ color: C.blueAcc }} />}
            loading={loading}
          />
          <KpiCard
            label="HS Code Accuracy"
            value={`${data.kpi.hsAccuracy.toFixed(1)}%`}
            sub="avg confidence score"
            trendValue={data.kpi.hsAccuracyChange}
            trendLabel="vs last period"
            accentColor={C.greenDark}
            icon={<TrendingUp size={20} style={{ color: C.greenDark }} />}
            loading={loading}
          />
          <KpiCard
            label="Duties Calculated"
            value={fmtShort(data.kpi.dutiesAmount)}
            sub="total duty value processed"
            trendLabel={`${data.kpi.dutiesShipments} shipments this period`}
            accentColor={C.amber}
            icon={<IndianRupee size={20} style={{ color: C.amber }} />}
            loading={loading}
          />
          <KpiCard
            label="Compliance Score"
            value={`${data.kpi.complianceScore}/100`}
            sub="document health score"
            trendLabel={`${data.kpi.compliancePending} alerts pending`}
            trendValue={data.kpi.compliancePending > 0 ? -data.kpi.compliancePending : 0}
            accentColor={C.redDark}
            icon={<ShieldCheck size={20} style={{ color: C.redDark }} />}
            loading={loading}
          />
        </div>

        {/* ── ROW 2: Query Activity Chart + Live Tool Feed ── */}
        <div className="grid grid-cols-1 lg:grid-cols-[65%_35%] gap-4">

          {/* Query Activity Chart */}
          <SectionCard
            title="Query Activity"
            action={<ChartToggle value={queryChartType} onChange={setQueryChartType} />}
          >
            {loading ? <SkeletonChart height={220} /> : data.queryActivity.length === 0 ? <EmptyState /> : (
              <>
                <ResponsiveContainer width="100%" height={220}>
                  {queryChartType === 'bar' ? (
                    <BarChart data={data.queryActivity} margin={{ top: 4, right: 4, left: 0, bottom: 0 }} barSize={16} barGap={4}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                      <XAxis dataKey="label" tick={{ fontSize: 11, fill: C.textS }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 11, fill: C.textS }} axisLine={false} tickLine={false} width={32} />
                      <Tooltip content={<CustomTooltip />} contentStyle={{ borderRadius: 8, border: '1px solid #f3f4f6' }} />
                      <Bar dataKey="hs"   name="HS Code Queries"    fill={C.blue}  radius={[4, 4, 0, 0]} />
                      <Bar dataKey="duty" name="Duty Calculations"  fill={C.teal}  radius={[4, 4, 0, 0]} />
                    </BarChart>
                  ) : queryChartType === 'line' ? (
                    <LineChart data={data.queryActivity} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                      <XAxis dataKey="label" tick={{ fontSize: 11, fill: C.textS }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 11, fill: C.textS }} axisLine={false} tickLine={false} width={32} />
                      <Tooltip content={<CustomTooltip />} contentStyle={{ borderRadius: 8, border: '1px solid #f3f4f6' }} />
                      <Line type="monotone" dataKey="hs"   name="HS Code Queries"   stroke={C.blue}  strokeWidth={2} dot={{ r: 3 }} />
                      <Line type="monotone" dataKey="duty" name="Duty Calculations" stroke={C.teal} strokeWidth={2} dot={{ r: 3 }} />
                    </LineChart>
                  ) : (
                    <AreaChart data={data.queryActivity} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="hsGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%"  stopColor={C.blue} stopOpacity={0.2} />
                          <stop offset="95%" stopColor={C.blue} stopOpacity={0.02} />
                        </linearGradient>
                        <linearGradient id="dutyGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%"  stopColor={C.teal} stopOpacity={0.2} />
                          <stop offset="95%" stopColor={C.teal} stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                      <XAxis dataKey="label" tick={{ fontSize: 11, fill: C.textS }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 11, fill: C.textS }} axisLine={false} tickLine={false} width={32} />
                      <Tooltip content={<CustomTooltip />} contentStyle={{ borderRadius: 8, border: '1px solid #f3f4f6' }} />
                      <Area type="monotone" dataKey="hs"   name="HS Code Queries"   stroke={C.blue}  strokeWidth={2} fill="url(#hsGrad)" />
                      <Area type="monotone" dataKey="duty" name="Duty Calculations" stroke={C.teal} strokeWidth={2} fill="url(#dutyGrad)" />
                    </AreaChart>
                  )}
                </ResponsiveContainer>
                <div className="flex items-center gap-5 mt-3">
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-2 rounded-sm inline-block" style={{ background: C.blue }} />
                    <span className="text-xs" style={{ color: C.textS }}>HS Code Queries</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-2 rounded-sm inline-block" style={{ background: C.teal }} />
                    <span className="text-xs" style={{ color: C.textS }}>Duty Calculations</span>
                  </div>
                </div>
              </>
            )}
          </SectionCard>

          {/* Live AI Tool Status Feed */}
          <SectionCard
            title="Tool Activity"
            action={
              <span className="flex items-center gap-1.5 text-xs" style={{ color: C.green }}>
                <span className="w-2 h-2 rounded-full animate-pulse" style={{ background: C.green }} />
                Live
              </span>
            }
          >
            <div className="space-y-3">
              {LIVE_FEED.map((item, i) => (
                <div key={i} className="flex items-start gap-3 py-2 px-3 rounded-lg hover:bg-gray-50 transition-colors">
                  <div
                    className="w-7 h-7 flex-shrink-0 rounded-md flex items-center justify-center text-white text-xs font-bold"
                    style={{ background: item.bg }}
                  >
                    {item.initial}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold truncate" style={{ color: C.textP }}>{item.tool}</p>
                    <p className="text-xs truncate" style={{ color: C.textS }}>
                      {item.query.length > 38 ? item.query.slice(0, 38) + '…' : item.query}
                    </p>
                  </div>
                  <div className="flex-shrink-0 flex flex-col items-end gap-1">
                    <span
                      className={`inline-flex items-center px-1.5 py-0.5 rounded text-xs font-semibold border ${confBg(item.conf)}`}
                    >
                      {item.conf}%
                    </span>
                    <span className="text-xs" style={{ color: C.textS }}>{item.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>
        </div>

        {/* ── ROW 3: Duty Breakdown + Top Tools ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

          {/* Duty Breakdown Chart */}
          <SectionCard
            title="Duty Breakdown by Category"
            action={
              <div className="flex gap-1">
                {(['bar', 'pie', 'area'] as const).map(t => (
                  <button
                    key={t}
                    onClick={() => setDutyChartMode(t)}
                    className={`px-2 py-1 text-xs rounded font-medium transition-colors ${
                      dutyChartMode === t
                        ? 'text-white'
                        : 'border border-gray-200 text-gray-500 hover:bg-gray-50'
                    }`}
                    style={dutyChartMode === t ? { background: C.blue } : undefined}
                  >
                    {t.charAt(0).toUpperCase() + t.slice(1)}
                  </button>
                ))}
              </div>
            }
          >
            {loading ? <SkeletonChart height={220} /> : (
              dutyChartMode === 'pie' ? (
                <div className="flex flex-col items-center">
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie
                        data={data.dutyPie}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={88}
                        paddingAngle={3}
                        dataKey="value"
                        stroke="none"
                        nameKey="name"
                      >
                        {data.dutyPie.map((_, i) => (
                          <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(val) => [`${Number(val).toFixed(1)}%`, '']}
                        contentStyle={{ borderRadius: 8, border: '1px solid #f3f4f6' }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 w-full mt-2">
                    {data.dutyPie.map((d, i) => (
                      <div key={d.name} className="flex items-center gap-1.5 text-xs">
                        <span className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                        <span style={{ color: C.textS }}>{d.name}</span>
                        <span className="font-medium ml-auto" style={{ color: C.textP }}>{d.value}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : dutyChartMode === 'area' ? (
                <ResponsiveContainer width="100%" height={220}>
                  <AreaChart data={data.dutyBar} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="bcdGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={C.blue} stopOpacity={0.2} />
                        <stop offset="95%" stopColor={C.blue} stopOpacity={0.02} />
                      </linearGradient>
                      <linearGradient id="igstGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={C.teal} stopOpacity={0.2} />
                        <stop offset="95%" stopColor={C.teal} stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                    <XAxis dataKey="label" tick={{ fontSize: 11, fill: C.textS }} axisLine={false} tickLine={false} />
                    <YAxis tickFormatter={v => fmtShort(v)} tick={{ fontSize: 11, fill: C.textS }} axisLine={false} tickLine={false} width={52} />
                    <Tooltip content={<CustomTooltip />} contentStyle={{ borderRadius: 8, border: '1px solid #f3f4f6' }} />
                    <Area type="monotone" dataKey="bcd"  name="BCD"  stroke={C.blue}   strokeWidth={2} fill="url(#bcdGrad)" />
                    <Area type="monotone" dataKey="igst" name="IGST" stroke={C.teal}   strokeWidth={2} fill="url(#igstGrad)" />
                    <Area type="monotone" dataKey="sws"  name="SWS"  stroke={C.amber}  strokeWidth={2} fill="none" />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={data.dutyBar} margin={{ top: 4, right: 4, left: 0, bottom: 0 }} barSize={12} barGap={2}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                    <XAxis dataKey="label" tick={{ fontSize: 11, fill: C.textS }} axisLine={false} tickLine={false} />
                    <YAxis tickFormatter={v => fmtShort(v)} tick={{ fontSize: 11, fill: C.textS }} axisLine={false} tickLine={false} width={52} />
                    <Tooltip content={<CustomTooltip />} contentStyle={{ borderRadius: 8, border: '1px solid #f3f4f6' }} />
                    <Bar dataKey="bcd"  name="BCD"  fill={C.blue}   radius={[4, 4, 0, 0]} />
                    <Bar dataKey="igst" name="IGST" fill={C.teal}   radius={[4, 4, 0, 0]} />
                    <Bar dataKey="sws"  name="SWS"  fill={C.amber}  radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )
            )}
          </SectionCard>

          {/* Top Tools Used */}
          <SectionCard title="Most Used Tools">
            {loading ? (
              <div className="space-y-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="flex justify-between mb-1">
                      <Skeleton className="h-3 w-36" />
                      <Skeleton className="h-3 w-12" />
                    </div>
                    <Skeleton className="h-1.5 w-full" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {data.topTools.map((tool, i) => (
                  <div key={tool.name}>
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-5 h-5 rounded flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                          style={{ background: i < 3 ? C.blue : C.textS, fontSize: 10 }}
                        >
                          {i + 1}
                        </span>
                        <span className="text-xs font-medium truncate" style={{ color: C.textP, maxWidth: 140 }}>{tool.name}</span>
                      </div>
                      <span className="text-xs font-semibold flex-shrink-0 ml-2" style={{ color: C.textS }}>
                        {tool.count.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full overflow-hidden" style={{ background: '#F1F5F9' }}>
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${Math.round((tool.count / maxTool) * 100)}%`, background: i < 3 ? C.blue : C.textS }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        </div>

        {/* ── ROW 4: Recent Queries Table + Quick Actions ── */}
        <div className="grid grid-cols-1 lg:grid-cols-[60%_40%] gap-4">

          {/* Recent Queries Table */}
          <SectionCard
            title="Recent Queries"
            action={
              <Link href="/tools/hs-code" className="text-xs font-medium hover:underline" style={{ color: C.blue }}>
                View All →
              </Link>
            }
          >
            {loading ? (
              <div className="space-y-2">
                {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-8 w-full" />)}
              </div>
            ) : (
              <div className="overflow-x-auto -mx-5 -mb-5">
                <table className="w-full text-xs">
                  <thead>
                    <tr style={{ background: '#F8FAFB', borderBottom: '1px solid #E5E7EB' }}>
                      <th className="text-left px-4 py-3 font-semibold uppercase tracking-wide text-xs" style={{ color: C.textS }}>Tool</th>
                      <th className="text-left px-4 py-3 font-semibold uppercase tracking-wide text-xs" style={{ color: C.textS }}>Query</th>
                      <th className="text-left px-4 py-3 font-semibold uppercase tracking-wide text-xs" style={{ color: C.textS }}>HS Code</th>
                      <th className="text-center px-4 py-3 font-semibold uppercase tracking-wide text-xs" style={{ color: C.textS }}>Conf.</th>
                      <th className="text-right px-4 py-3 font-semibold uppercase tracking-wide text-xs" style={{ color: C.textS }}>Duty</th>
                      <th className="text-center px-4 py-3 font-semibold uppercase tracking-wide text-xs" style={{ color: C.textS }}>Status</th>
                      <th className="text-right px-4 py-3 font-semibold uppercase tracking-wide text-xs" style={{ color: C.textS }}>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {RECENT_QUERIES.map((row, i) => (
                      <tr
                        key={i}
                        className="hover:bg-gray-50 transition-colors"
                        style={{ background: i % 2 === 0 ? '#FFFFFF' : '#F8FAFB', borderBottom: '1px solid #F1F5F9' }}
                      >
                        <td className="px-4 py-3 font-medium whitespace-nowrap" style={{ color: C.textP }}>{row.tool}</td>
                        <td className="px-4 py-3 max-w-[160px]">
                          <span className="truncate block" style={{ color: C.textS }}>{row.query}</span>
                        </td>
                        <td className="px-4 py-3 font-mono whitespace-nowrap" style={{ color: C.textP }}>{row.hs}</td>
                        <td className="px-4 py-3 text-center">
                          <span
                            className="inline-block px-1.5 py-0.5 rounded text-xs font-semibold border"
                            style={{ color: confColor(row.conf), borderColor: confColor(row.conf) + '40', background: confColor(row.conf) + '10' }}
                          >
                            {row.conf}%
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap font-medium" style={{ color: C.textP }}>
                          {row.duty ? fmtINR(row.duty) : '—'}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <StatusBadge status={row.status} />
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap" style={{ color: C.textS }}>{row.date}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </SectionCard>

          {/* Quick Actions + Compliance Alerts */}
          <div className="space-y-4">
            <SectionCard title="Quick Actions">
              <div className="grid grid-cols-2 gap-2">
                {[
                  { href: '/tools/hs-code',        icon: <Search size={15} />,      label: 'Classify HS Code',   primary: true  },
                  { href: '/tools/duty-calculator', icon: <Calculator size={15} />,  label: 'Calculate Duty',     primary: false },
                  { href: '/tools/document-checker',icon: <FileCheck size={15} />,   label: 'Check Documents',    primary: false },
                  { href: '/tools/buyer-finder',    icon: <Users size={15} />,       label: 'Find Buyers',        primary: false },
                  { href: '/tools/landed-cost',     icon: <Package size={15} />,     label: 'Landed Cost',        primary: false },
                  { href: '/tools/trade-intelligence',icon: <BarChart3 size={15} />, label: 'Trade Intel',        primary: false },
                ].map(({ href, icon, label, primary }) => (
                  <Link
                    key={href}
                    href={href}
                    className={`flex items-center gap-2 rounded-lg px-3 py-2.5 text-xs font-medium transition-all hover:-translate-y-0.5 ${
                      primary ? 'text-white' : 'hover:bg-gray-50'
                    }`}
                    style={
                      primary
                        ? { background: `linear-gradient(135deg, ${C.teal}, ${C.tealDark})`, boxShadow: `0 4px 12px ${C.teal}33` }
                        : { border: `1.5px solid ${C.border}`, color: C.textP }
                    }
                  >
                    {icon}
                    <span>{label}</span>
                  </Link>
                ))}
              </div>
            </SectionCard>

            <SectionCard title="Compliance Alerts">
              <div className="space-y-2.5">
                {COMPLIANCE_ALERTS.map((a, i) => (
                  <div key={i} className="flex items-start gap-2.5 text-xs">
                    <span className="flex-shrink-0 mt-0.5">{a.icon}</span>
                    <span style={{ color: C.textP }}>{a.text}</span>
                  </div>
                ))}
              </div>
            </SectionCard>
          </div>
        </div>

        {/* ── ROW 5: TradeGuide AI Summary ── */}
        <div
          className="rounded-xl border p-5"
          style={{ background: '#eff6ff', borderColor: '#bfdbfe' }}
        >
          <div className="flex items-center gap-2 mb-4">
            <MessageSquare size={16} style={{ color: C.blue }} />
            <h2 className="text-sm font-semibold" style={{ color: C.textP, fontFamily: 'var(--font-heading)' }}>
              TradeGuide AI — Recent Conversations
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {TRADEGUIDE_CHATS.map((chat, i) => (
              <div
                key={i}
                className="bg-white rounded-xl p-4 border border-blue-100 flex flex-col gap-3"
                style={{ boxShadow: '0 1px 3px rgba(37,99,235,0.08)', borderLeft: `3px solid ${chat.sc}` }}
              >
                <p className="text-sm font-semibold leading-snug" style={{ color: C.textP }}>{chat.title}</p>
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-xs" style={{ color: C.textS }}>
                    <MessageSquare size={11} />
                    {chat.msgs} messages
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium text-white"
                      style={{ background: chat.sc }}
                    >
                      <Zap size={10} />
                      {chat.stage}
                    </span>
                  </div>
                </div>
                <Link
                  href="/tradeguide"
                  className="flex items-center gap-1 text-xs font-semibold mt-auto hover:underline"
                  style={{ color: C.blue }}
                >
                  Continue <ArrowUpRight size={12} />
                </Link>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
