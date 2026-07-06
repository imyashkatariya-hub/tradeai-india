'use client';

import { useState, useCallback } from 'react';
import Image from 'next/image';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend,
  LineChart, Line, PieChart, Pie, Cell,
} from 'recharts';
import { Lock, ChevronDown, ChevronUp, ExternalLink, Download, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { DataSourceBadge, DataDisclaimer } from '@/components/trust';

// ── Types ─────────────────────────────────────────────────────────────────────
interface Opportunity {
  rank: number;
  countryCode: string;
  countryName: string;
  opportunityScore: number;
  totalImports: number;
  fromIndia: number;
  indiaSharePercent: number;
  growthRate: number;
  marketStatus: string;
  fta?: { hasAgreement: boolean; agreement?: string; short?: string };
}

interface ScanResult {
  opportunities: Opportunity[];
  totalFound: number;
  limitApplied: number;
  cached: boolean;
}

interface GrowthPoint {
  year: number;
  value: number;
}

interface Competitor {
  rank: number;
  countryCode: string;
  countryName: string;
  exportValue: number;
  marketSharePercent: number;
  isIndia: boolean;
}

interface DeepDive {
  bilateralTrade: { fromIndia: number; year: number };
  totalMarketValue: number;
  indiaPosition: { rank: number | null; value: number; marketSharePercent: number };
  topCompetitors: Competitor[];
}

// ── Countries ─────────────────────────────────────────────────────────────────
const COUNTRIES = [
  { code: '699', name: 'India' },
  { code: '156', name: 'China' },
  { code: '840', name: 'United States' },
  { code: '784', name: 'UAE' },
  { code: '276', name: 'Germany' },
  { code: '826', name: 'United Kingdom' },
  { code: '764', name: 'Thailand' },
  { code: '643', name: 'Russia' },
  { code: '36',  name: 'Australia' },
  { code: '124', name: 'Canada' },
  { code: '392', name: 'Japan' },
  { code: '410', name: 'South Korea' },
  { code: '702', name: 'Singapore' },
  { code: '682', name: 'Saudi Arabia' },
  { code: '528', name: 'Netherlands' },
  { code: '380', name: 'Italy' },
  { code: '250', name: 'France' },
  { code: '76',  name: 'Brazil' },
  { code: '710', name: 'South Africa' },
  { code: '360', name: 'Indonesia' },
  { code: '458', name: 'Malaysia' },
  { code: '818', name: 'Egypt' },
  { code: '792', name: 'Turkey' },
  { code: '586', name: 'Pakistan' },
  { code: '50',  name: 'Bangladesh' },
  { code: '144', name: 'Sri Lanka' },
  { code: '404', name: 'Kenya' },
  { code: '566', name: 'Nigeria' },
  { code: '484', name: 'Mexico' },
  { code: '704', name: 'Vietnam' },
];

const YEARS = ['2023', '2022', '2021', '2020', '2019'];

const CHART_COLORS = ['#F97316', '#0EA5E9', '#10B981', '#8B5CF6', '#EC4899', '#6366F1', '#14B8A6', '#F59E0B'];

// ── Formatting helpers ────────────────────────────────────────────────────────
function fmtUSD(v: number): string {
  if (v >= 1e9) return `$${(v / 1e9).toFixed(2)}B`;
  if (v >= 1e6) return `$${(v / 1e6).toFixed(2)}M`;
  if (v >= 1e3) return `$${(v / 1e3).toFixed(1)}K`;
  return `$${v.toFixed(0)}`;
}
function fmtINR(usd: number): string {
  const inr = usd * 83;
  if (inr >= 1e7) return `₹${(inr / 1e7).toFixed(2)} Cr`;
  if (inr >= 1e5) return `₹${(inr / 1e5).toFixed(2)} L`;
  return `₹${inr.toFixed(0)}`;
}

function ScoreBadge({ score }: { score: number }) {
  let color = 'bg-gray-100 text-gray-600 border-gray-300';
  let label = 'LOW PRIORITY';
  if (score >= 90) { color = 'bg-green-50 text-green-700 border-green-400'; label = 'EXCELLENT'; }
  else if (score >= 70) { color = 'bg-blue-50 text-blue-700 border-blue-400'; label = 'GOOD'; }
  else if (score >= 50) { color = 'bg-orange-50 text-orange-700 border-orange-400'; label = 'MODERATE'; }

  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${color}`}>
      {score}/100 — {label}
    </span>
  );
}

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    'High Opportunity': 'bg-green-100 text-green-700',
    'Moderate Opportunity': 'bg-blue-100 text-blue-700',
    'Emerging': 'bg-orange-100 text-orange-700',
    'Low Priority': 'bg-gray-100 text-gray-600',
  };
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${colors[status] || 'bg-gray-100 text-gray-600'}`}>
      {status}
    </span>
  );
}

// ── Loading animation with cycling messages ───────────────────────────────────
function LoadingOverlay() {
  const messages = [
    'Fetching trade data from UN Comtrade...',
    'Analysing 200+ import markets...',
    'Calculating growth trends...',
    'Computing opportunity scores...',
    'Ranking best markets for you...',
  ];
  const [msgIdx, setMsgIdx] = useState(0);

  useState(() => {
    const timer = setInterval(() => setMsgIdx(i => (i + 1) % messages.length), 2500);
    return () => clearInterval(timer);
  });

  return (
    <div className="flex flex-col items-center justify-center py-20 gap-6">
      <div className="w-14 h-14 border-4 border-orange-200 border-t-orange-500 rounded-full animate-spin" />
      <div className="text-center">
        <p className="text-text-primary font-medium">{messages[msgIdx]}</p>
        <div className="mt-3 w-64 h-2 bg-gray-200 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-orange-400 to-orange-600 rounded-full animate-pulse" style={{ width: `${(msgIdx + 1) * 20}%` }} />
        </div>
      </div>
    </div>
  );
}

function ErrBox({ msg }: { msg: string }) {
  return <div className="mt-4 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">⚠️ {msg}</div>;
}

// ── Deep Dive Panel ───────────────────────────────────────────────────────────
function DeepDivePanel({ opp, hsCode }: { opp: Opportunity; hsCode: string }) {
  const [deepDive, setDeepDive] = useState<DeepDive | null>(null);
  const [trends, setTrends] = useState<GrowthPoint[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    if (deepDive) return;
    setLoading(true); setError('');
    try {
      const [ddRes, trRes] = await Promise.all([
        fetch(`/api/tools/market-opportunity?type=market-deep-dive&hsCode=${hsCode}&countryCode=${opp.countryCode}&year=2023`),
        fetch(`/api/tools/market-opportunity?type=growth-trends&hsCode=${hsCode}&countryCode=${opp.countryCode}`),
      ]);
      const ddJson = await ddRes.json();
      const trJson = await trRes.json();
      if (!ddRes.ok) throw new Error(ddJson.error || 'Failed to load');
      setDeepDive(ddJson.data);
      setTrends(trJson.data || []);
    } catch (e) { setError(e instanceof Error ? e.message : 'Failed'); }
    finally { setLoading(false); }
  }, [opp.countryCode, hsCode, deepDive]);

  const [expanded, setExpanded] = useState(false);

  return (
    <div className="mt-3">
      <button
        onClick={() => { setExpanded(!expanded); loadData(); }}
        className="text-sm text-orange-600 hover:text-orange-700 font-medium flex items-center gap-1"
      >
        {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        {expanded ? 'Hide Details' : 'View Full Report'}
      </button>

      {expanded && (
        <div className="mt-4 space-y-6 bg-gray-50 dark:bg-gray-800/50 rounded-xl p-5 border border-gray-200 dark:border-gray-700">
          {loading && <div className="flex justify-center py-8"><div className="w-8 h-8 border-3 border-orange-200 border-t-orange-500 rounded-full animate-spin" /></div>}
          {error && <ErrBox msg={error} />}

          {deepDive && (
            <>
              {/* India Position */}
              <div>
                <h4 className="font-semibold text-text-primary mb-3">India&apos;s Position in {opp.countryName}</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div className="bg-white dark:bg-gray-900 rounded-lg p-3 border">
                    <p className="text-xs text-text-secondary">India&apos;s Rank</p>
                    <p className="text-xl font-bold text-orange-600">#{deepDive.indiaPosition.rank || 'N/A'}</p>
                  </div>
                  <div className="bg-white dark:bg-gray-900 rounded-lg p-3 border">
                    <p className="text-xs text-text-secondary">India&apos;s Exports</p>
                    <p className="text-xl font-bold text-green-600">{fmtUSD(deepDive.indiaPosition.value)}</p>
                  </div>
                  <div className="bg-white dark:bg-gray-900 rounded-lg p-3 border">
                    <p className="text-xs text-text-secondary">India&apos;s Share</p>
                    <p className="text-xl font-bold text-blue-600">{deepDive.indiaPosition.marketSharePercent}%</p>
                  </div>
                  <div className="bg-white dark:bg-gray-900 rounded-lg p-3 border">
                    <p className="text-xs text-text-secondary">Total Market</p>
                    <p className="text-xl font-bold text-text-primary">{fmtUSD(deepDive.totalMarketValue)}</p>
                  </div>
                </div>
              </div>

              {/* Competitor Pie Chart */}
              {deepDive.topCompetitors.length > 0 && (
                <div>
                  <h4 className="font-semibold text-text-primary mb-3">Who Supplies {opp.countryName}?</h4>
                  <div className="grid md:grid-cols-2 gap-4">
                    <ResponsiveContainer width="100%" height={280}>
                      <PieChart>
                        <Pie
                          data={deepDive.topCompetitors.slice(0, 7)}
                          dataKey="marketSharePercent"
                          nameKey="countryName"
                          cx="50%"
                          cy="50%"
                          innerRadius={55}
                          outerRadius={100}
                          paddingAngle={2}
                          label={(props: { name?: string; value?: number }) => `${props.name || ''} ${props.value || 0}%`}
                        >
                          {deepDive.topCompetitors.slice(0, 7).map((c, i) => (
                            <Cell key={c.countryCode} fill={c.isIndia ? '#F97316' : CHART_COLORS[(i + 1) % CHART_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(v) => `${v}%`} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="space-y-1.5">
                      {deepDive.topCompetitors.slice(0, 10).map((c, i) => (
                        <div key={c.countryCode} className={`flex items-center justify-between text-sm p-2 rounded ${c.isIndia ? 'bg-orange-50 border border-orange-200 font-semibold' : ''}`}>
                          <span className="flex items-center gap-2">
                            <span className="w-3 h-3 rounded-full" style={{ backgroundColor: c.isIndia ? '#F97316' : CHART_COLORS[(i + 1) % CHART_COLORS.length] }} />
                            {c.countryName} {c.isIndia && '🇮🇳'}
                          </span>
                          <span>{fmtUSD(c.exportValue)} ({c.marketSharePercent}%)</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Growth Trend Line Chart */}
              {trends.length > 0 && (
                <div>
                  <h4 className="font-semibold text-text-primary mb-3">India&apos;s Export Trend to {opp.countryName} (2019-2023)</h4>
                  <ResponsiveContainer width="100%" height={250}>
                    <LineChart data={trends}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="year" />
                      <YAxis tickFormatter={(v: number) => fmtUSD(v)} />
                      <Tooltip formatter={(v) => [fmtUSD(Number(v)), 'Trade Value']} />
                      <Line type="monotone" dataKey="value" stroke="#F97316" strokeWidth={3} dot={{ fill: '#F97316', r: 5 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}

              {/* Quick Actions */}
              <div className="flex flex-wrap gap-2">
                <a href={`/tools/buyer-finder?country=${opp.countryName}&hsCode=${hsCode}`}
                  className="px-4 py-2 text-sm bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition flex items-center gap-1.5">
                  <ExternalLink size={14} /> Find Buyers Here
                </a>
                <a href={`/tools/duty-calculator?hsCode=${hsCode}&country=${opp.countryName}`}
                  className="px-4 py-2 text-sm bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition flex items-center gap-1.5">
                  <ExternalLink size={14} /> Calculate Duty & Cost
                </a>
                <a href={`/tools/packaging-compliance?country=${opp.countryName}`}
                  className="px-4 py-2 text-sm bg-green-500 text-white rounded-lg hover:bg-green-600 transition flex items-center gap-1.5">
                  <ExternalLink size={14} /> Check Compliance
                </a>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function MarketOpportunityPage() {
  // Search state
  const [hsCode, setHsCode] = useState('');
  const [reporterCode, setReporterCode] = useState('699');
  const [year, setYear] = useState('2023');
  const [analysisType, setAnalysisType] = useState('export');

  // Results state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<ScanResult | null>(null);
  const [tier, setTier] = useState('');

  const search = useCallback(async () => {
    if (!hsCode.trim()) { setError('Please enter an HS code or product name'); return; }
    setLoading(true); setError(''); setResult(null);
    try {
      const p = new URLSearchParams({
        type: 'opportunity-scan',
        year,
        hsCode: hsCode.trim(),
        reporterCode,
        analysisType,
      });
      const res = await fetch(`/api/tools/market-opportunity?${p}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'API error');
      setResult(json.data);
      setTier(json.tier || 'FREE');
    } catch (e) { setError(e instanceof Error ? e.message : 'Search failed'); }
    finally { setLoading(false); }
  }, [hsCode, year, reporterCode, analysisType]);

  const opportunities = result?.opportunities || [];

  // Chart data for top markets bar chart
  const barData = opportunities.slice(0, 10).map(o => ({
    name: o.countryName.length > 12 ? o.countryName.slice(0, 12) + '...' : o.countryName,
    value: o.totalImports,
    score: o.opportunityScore,
  }));

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start gap-4">
        <Image src="/icons/3d/market-finder.png" alt="Market Finder" width={52} height={52} className="object-contain" />
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="font-heading text-2xl md:text-3xl font-bold text-text-primary">Market Opportunity Finder</h1>
            <span className="px-2.5 py-0.5 bg-orange-100 text-orange-700 rounded-full text-xs font-semibold">Powered by UN Comtrade</span>
          </div>
          <p className="text-text-secondary mt-1">Discover the best global markets for your product using real UN trade data</p>
          <DataSourceBadge variant="standard" year={parseInt(year) || 2023} className="mt-2" />
        </div>
      </div>

      {/* Search Panel */}
      <div className="bg-white dark:bg-card rounded-2xl shadow-card border border-border p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* HS Code Input */}
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1.5">Product / HS Code</label>
            <input
              type="text"
              value={hsCode}
              onChange={e => setHsCode(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && search()}
              placeholder="e.g. 100630, 6109 (2-6 digits, no dots)"
              className="w-full px-4 py-2.5 rounded-xl border border-border bg-white text-gray-900 text-sm focus:ring-2 focus:ring-orange-400 focus:border-orange-400 outline-none"
            />
          </div>

          {/* Exporting Country */}
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1.5">Exporting Country</label>
            <select
              value={reporterCode}
              onChange={e => setReporterCode(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-border bg-white text-gray-900 text-sm focus:ring-2 focus:ring-orange-400 outline-none"
            >
              {COUNTRIES.map(c => <option key={c.code} value={c.code}>{c.name}</option>)}
            </select>
          </div>

          {/* Year */}
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1.5">Year</label>
            <select
              value={year}
              onChange={e => setYear(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-border bg-white text-gray-900 text-sm focus:ring-2 focus:ring-orange-400 outline-none"
            >
              {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>

          {/* Analysis Type */}
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1.5">Analysis Type</label>
            <select
              value={analysisType}
              onChange={e => setAnalysisType(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-border bg-white text-gray-900 text-sm focus:ring-2 focus:ring-orange-400 outline-none"
            >
              <option value="export">Where to Export (Find Buyers)</option>
              <option value="import">Where to Import From (Find Suppliers)</option>
            </select>
          </div>
        </div>

        <div className="mt-5 flex items-center gap-4">
          <button
            onClick={search}
            disabled={loading}
            className="px-8 py-3 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-semibold rounded-xl hover:from-orange-600 hover:to-orange-700 transition shadow-lg shadow-orange-200 disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <TrendingUp size={18} />
            )}
            Find Best Markets →
          </button>
          <p className="text-xs text-text-secondary">Analysing 200+ countries with real trade data</p>
        </div>
      </div>

      {/* Error */}
      {error && <ErrBox msg={error} />}

      {/* Loading */}
      {loading && <LoadingOverlay />}

      {/* Results */}
      {result && !loading && (
        <>
          {/* Summary Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-card rounded-xl shadow-card border border-border p-4">
              <p className="text-xs text-text-secondary">Total Countries Found</p>
              <p className="text-2xl font-bold text-text-primary">{result.totalFound}</p>
            </div>
            <div className="bg-white dark:bg-card rounded-xl shadow-card border border-border p-4">
              <p className="text-xs text-text-secondary">Showing</p>
              <p className="text-2xl font-bold text-orange-600">{result.opportunities.length}</p>
            </div>
            <div className="bg-white dark:bg-card rounded-xl shadow-card border border-border p-4">
              <p className="text-xs text-text-secondary">Top Market</p>
              <p className="text-lg font-bold text-green-600 truncate">{opportunities[0]?.countryName || '-'}</p>
            </div>
            <div className="bg-white dark:bg-card rounded-xl shadow-card border border-border p-4">
              <p className="text-xs text-text-secondary">Best Score</p>
              <p className="text-2xl font-bold text-blue-600">{opportunities[0]?.opportunityScore || 0}/100</p>
            </div>
          </div>

          {/* Tier Upgrade Banner */}
          {result.totalFound > result.limitApplied && (
            <div className="bg-gradient-to-r from-orange-50 to-orange-100 border border-orange-200 rounded-xl p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Lock size={20} className="text-orange-500" />
                <p className="text-sm text-orange-800">
                  Showing <strong>{result.opportunities.length}</strong> of <strong>{result.totalFound}</strong> opportunities.
                  Upgrade to unlock all markets + PDF reports.
                </p>
              </div>
              <a href="/pricing" className="px-4 py-2 bg-orange-500 text-white text-sm font-semibold rounded-lg hover:bg-orange-600 transition">
                Upgrade Plan
              </a>
            </div>
          )}

          {/* Opportunity Cards */}
          <div className="space-y-4">
            <h2 className="font-heading text-xl font-bold text-text-primary">Top Market Opportunities</h2>
            {opportunities.map(opp => {
              const borderColor = opp.opportunityScore >= 90 ? 'border-green-400'
                : opp.opportunityScore >= 70 ? 'border-blue-400'
                : opp.opportunityScore >= 50 ? 'border-orange-400' : 'border-gray-300';

              return (
                <div key={opp.countryCode} className={`bg-white dark:bg-card rounded-xl shadow-card border-l-4 ${borderColor} border border-border p-5`}>
                  {/* Card Header */}
                  <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-8 flex items-center justify-center bg-orange-100 text-orange-700 font-bold rounded-full text-sm">
                        {opp.rank}
                      </span>
                      <h3 className="text-lg font-semibold text-text-primary">{opp.countryName}</h3>
                      <StatusBadge status={opp.marketStatus} />
                      {opp.fta?.hasAgreement && (
                        <span
                          title={`${opp.fta.agreement} in force — preferential duty may apply. Verify the exact rate & rules of origin on DGFT.`}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-green-100 text-green-700 border border-green-200"
                        >
                          🤝 {opp.fta.short} — duty advantage
                        </span>
                      )}
                    </div>
                    <ScoreBadge score={opp.opportunityScore} />
                  </div>

                  {/* Card Stats */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <p className="text-text-secondary">Trade Value</p>
                      <p className="font-semibold text-text-primary">{fmtUSD(opp.totalImports)}</p>
                      <p className="text-xs text-text-secondary">{fmtINR(opp.totalImports)}</p>
                    </div>
                    <div>
                      <p className="text-text-secondary">From India</p>
                      <p className="font-semibold text-text-primary">{fmtUSD(opp.fromIndia)}</p>
                      <p className="text-xs text-text-secondary">{opp.indiaSharePercent}% share</p>
                    </div>
                    <div>
                      <p className="text-text-secondary">Growth Rate</p>
                      <p className="font-semibold flex items-center gap-1">
                        {opp.growthRate > 0 ? <TrendingUp size={14} className="text-green-500" /> :
                         opp.growthRate < 0 ? <TrendingDown size={14} className="text-red-500" /> :
                         <Minus size={14} className="text-gray-400" />}
                        <span className={opp.growthRate > 0 ? 'text-green-600' : opp.growthRate < 0 ? 'text-red-600' : 'text-gray-600'}>
                          {opp.growthRate > 0 ? '+' : ''}{opp.growthRate}%
                        </span>
                      </p>
                    </div>
                    <div>
                      <p className="text-text-secondary">India Share</p>
                      <p className="font-semibold text-text-primary">{opp.indiaSharePercent}%</p>
                      <p className="text-xs text-text-secondary">
                        {opp.indiaSharePercent < 5 ? '🟢 Low share = Opportunity' : opp.indiaSharePercent < 15 ? '🟡 Moderate' : '🔵 Strong'}
                      </p>
                    </div>
                  </div>

                  {/* Deep Dive */}
                  <DeepDivePanel opp={opp} hsCode={hsCode} />
                </div>
              );
            })}
          </div>

          {/* Bar Chart — Top Markets */}
          {barData.length > 0 && (
            <div className="bg-white dark:bg-card rounded-xl shadow-card border border-border p-6">
              <h3 className="font-heading font-semibold text-lg text-text-primary mb-4">Top Markets by Trade Value</h3>
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={barData} margin={{ top: 5, right: 20, bottom: 5, left: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} angle={-30} textAnchor="end" height={70} />
                  <YAxis tickFormatter={(v: number) => fmtUSD(v)} tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(v) => [fmtUSD(Number(v)), 'Trade Value']} />
                  <Legend />
                  <Bar dataKey="value" name="Trade Value (USD)" fill="#F97316" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Data Source & Disclaimer */}
          <DataDisclaimer year={parseInt(year) || 2023} />
          {result.cached && (
            <p className="text-xs text-text-secondary mt-2">📦 Data cached — faster response. Updated within last 24 hours.</p>
          )}
        </>
      )}
    </div>
  );
}
