'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ChevronLeft, Bell, Download, Lock, ArrowUpRight, Loader2,
  AlertCircle, Building2, Package, Globe, TrendingUp, DollarSign,
  Ship, Hash,
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import { canAccessTool, type SubscriptionTier } from '@/lib/access-control';
import type { Shipment, BolCompany } from '@/lib/db';

interface CompanyProfile {
  company: BolCompany & { slug: string; total_trade_value_usd: number };
  recent_shipments: Shipment[];
  shipment_volume_chart: { month: string; count: number; value_usd: number }[];
  top_hs_codes: { hs_code: string; description: string; count: number }[];
  top_trade_partners: { name: string; count: number; direction: string }[];
  unique_countries: number;
}

const CHART_COLORS = ['#1ABC9C', '#3B82F6', '#F59E0B', '#EF4444', '#8B5CF6'];

function formatValue(usd?: number) {
  if (!usd) return '$0';
  if (usd >= 1_000_000_000) return `$${(usd / 1_000_000_000).toFixed(1)}B`;
  if (usd >= 1_000_000) return `$${(usd / 1_000_000).toFixed(1)}M`;
  if (usd >= 1_000) return `$${(usd / 1_000).toFixed(0)}K`;
  return `$${usd.toFixed(0)}`;
}

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function companyInitials(name: string) {
  return name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();
}

function companyToSlug(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="bg-white border border-border-light rounded-xl p-4 flex items-center gap-3">
      <div className="w-10 h-10 rounded-xl bg-teal/10 flex items-center justify-center text-teal flex-shrink-0">
        {icon}
      </div>
      <div>
        <div className="text-xl font-bold text-text-primary">{value}</div>
        <div className="text-xs text-text-muted">{label}</div>
      </div>
    </div>
  );
}

export default function CompanyProfilePage() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;
  const { data: session } = useSession();

  const user = session?.user as Record<string, unknown> | undefined;
  const tier = (user?.subscriptionTier as SubscriptionTier) || 'FREE';
  const email = user?.email as string | undefined;
  const isPro = canAccessTool(tier, 'shipment-search', email);

  const [profile, setProfile] = useState<CompanyProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [alertCreated, setAlertCreated] = useState(false);
  const [alertLoading, setAlertLoading] = useState(false);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    fetch(`/api/company/${slug}`)
      .then(r => r.json())
      .then((data: CompanyProfile & { error?: string; not_found?: boolean }) => {
        if (data.error) {
          setError(data.error);
        } else {
          setProfile(data as CompanyProfile);
        }
      })
      .catch(() => setError('Failed to load company profile.'))
      .finally(() => setLoading(false));
  }, [slug]);

  async function handleMonitorAlert() {
    if (!profile) return;
    setAlertLoading(true);
    try {
      const res = await fetch('/api/alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          alert_type: 'company',
          alert_value: profile.company.canonical_name,
          alert_label: profile.company.canonical_name,
          email_notify: true,
        }),
      });
      if (res.ok) setAlertCreated(true);
    } finally {
      setAlertLoading(false);
    }
  }

  // ── Pro gate ──
  if (!isPro && !loading) {
    return (
      <div className="min-h-screen bg-content-bg flex items-center justify-center p-6">
        <div className="max-w-md w-full text-center">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center mx-auto mb-5 shadow-lg">
            <Lock size={28} className="text-white" />
          </div>
          <h2 className="text-xl font-bold text-text-primary mb-2">Company Trade Profiles — Pro Feature</h2>
          <p className="text-text-secondary mb-6 text-sm">Upgrade to Pro to see full shipment history, trading partners, and price trends for any company.</p>
          <Link href="/pricing" className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-teal to-teal-dark text-white font-semibold rounded-xl hover:opacity-90 transition-opacity">
            Upgrade to Pro <ArrowUpRight size={16} />
          </Link>
        </div>
      </div>
    );
  }

  // ── Loading ──
  if (loading) {
    return (
      <div className="min-h-screen bg-content-bg flex items-center justify-center">
        <div className="text-center">
          <Loader2 size={32} className="animate-spin text-teal mx-auto mb-3" />
          <p className="text-text-secondary text-sm">Loading company profile…</p>
        </div>
      </div>
    );
  }

  // ── Error / Not found ──
  if (error || !profile) {
    return (
      <div className="min-h-screen bg-content-bg flex items-center justify-center p-6">
        <div className="max-w-md w-full text-center">
          <AlertCircle size={40} className="text-text-muted mx-auto mb-4" />
          <h2 className="text-xl font-bold text-text-primary mb-2">Company Not Found</h2>
          <p className="text-text-secondary text-sm mb-6">
            {error || 'No shipment records found for this company. The company may trade under a different name or may not have filed customs records in our database.'}
          </p>
          <Link href="/tools/shipment-search" className="text-teal hover:underline text-sm">← Back to Shipment Search</Link>
        </div>
      </div>
    );
  }

  const { company, recent_shipments, shipment_volume_chart, top_hs_codes, top_trade_partners, unique_countries } = profile;

  const chartData = shipment_volume_chart.map(m => ({
    month: m.month.substring(5), // MM
    count: m.count,
    value: Math.round(m.value_usd / 1000), // in $K
  }));

  const pieData = top_hs_codes.map(h => ({ name: h.hs_code, value: h.count }));

  return (
    <div className="min-h-screen bg-content-bg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Back link */}
        <Link href="/tools/shipment-search" className="inline-flex items-center gap-1.5 text-sm text-text-secondary hover:text-teal mb-5 transition-colors">
          <ChevronLeft size={16} /> Back to search
        </Link>

        {/* Company header */}
        <div className="bg-white border border-border-light rounded-2xl p-6 mb-5 shadow-sm">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-navy to-indigo-800 flex items-center justify-center flex-shrink-0 shadow-md">
              <span className="text-white font-bold text-lg">{companyInitials(company.canonical_name)}</span>
            </div>
            <div className="flex-1">
              <h1 className="text-xl font-bold text-text-primary">{company.canonical_name}</h1>
              <div className="flex flex-wrap items-center gap-3 mt-1">
                <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium capitalize ${company.company_type === 'both' ? 'bg-purple-50 text-purple-700' : company.company_type === 'importer' ? 'bg-blue-50 text-blue-700' : 'bg-green-50 text-green-700'}`}>
                  {company.company_type === 'both' ? 'Importer + Exporter' : company.company_type === 'importer' ? 'Importer' : 'Exporter'}
                </span>
                {company.first_seen_date && (
                  <span className="text-xs text-text-muted">Since {new Date(company.first_seen_date).getFullYear()}</span>
                )}
                {company.iec_code && <span className="text-xs text-text-muted">IEC: {company.iec_code}</span>}
                {company.city && <span className="text-xs text-text-muted">{company.city}{company.state ? `, ${company.state}` : ''}</span>}
              </div>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                onClick={handleMonitorAlert}
                disabled={alertCreated || alertLoading}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-medium transition-colors ${alertCreated ? 'bg-teal/10 text-teal border-teal' : 'bg-white text-text-secondary border-border-light hover:border-teal hover:text-teal'}`}
              >
                {alertLoading ? <Loader2 size={14} className="animate-spin" /> : <Bell size={14} />}
                {alertCreated ? 'Monitoring' : 'Monitor'}
              </button>
              <button className="flex items-center gap-2 px-4 py-2 rounded-xl border border-border-light text-sm font-medium text-text-secondary hover:border-teal hover:text-teal transition-colors">
                <Download size={14} /> Report
              </button>
            </div>
          </div>
        </div>

        {/* Stats cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
          <StatCard icon={<Ship size={18} />} label="Total Shipments" value={company.total_shipments.toLocaleString()} />
          <StatCard icon={<DollarSign size={18} />} label="Trade Value" value={formatValue(company.total_trade_value_usd)} />
          <StatCard icon={<Globe size={18} />} label="Countries" value={String(unique_countries)} />
          <StatCard icon={<Hash size={18} />} label="HS Codes" value={String(top_hs_codes.length)} />
        </div>

        {/* Charts row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
          {/* Volume chart */}
          <div className="bg-white border border-border-light rounded-2xl p-5 shadow-sm">
            <h3 className="font-semibold text-text-primary mb-4 text-sm">Shipment Volume (Last 12 Months)</h3>
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94A3B8' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} />
                  <Tooltip
                    contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #E2E8F0' }}
                    formatter={(val, name) => ([name === 'count' ? `${val} shipments` : `$${val}K`, name === 'count' ? 'Shipments' : 'Value']) as [string, string]}
                  />
                  <Bar dataKey="count" fill="#1ABC9C" radius={[4, 4, 0, 0]} name="count" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[200px] flex items-center justify-center text-text-muted text-sm">No recent shipment data</div>
            )}
          </div>

          {/* Top HS codes donut */}
          <div className="bg-white border border-border-light rounded-2xl p-5 shadow-sm">
            <h3 className="font-semibold text-text-primary mb-4 text-sm">Top HS Codes</h3>
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" nameKey="name">
                    {pieData.map((_, idx) => (
                      <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[200px] flex items-center justify-center text-text-muted text-sm">No HS code data available</div>
            )}
          </div>
        </div>

        {/* Trade partners + Countries */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
          <div className="bg-white border border-border-light rounded-2xl p-5 shadow-sm">
            <h3 className="font-semibold text-text-primary mb-4 text-sm flex items-center gap-2">
              <TrendingUp size={15} className="text-teal" /> Top Trading Partners
            </h3>
            {top_trade_partners.length > 0 ? (
              <div className="space-y-3">
                {top_trade_partners.map((p, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-xs text-text-muted w-4">{i + 1}.</span>
                      {p.name ? (
                        <Link href={`/company/${companyToSlug(p.name)}`} className="text-sm text-text-primary hover:text-teal truncate transition-colors font-medium">
                          {p.name}
                        </Link>
                      ) : <span className="text-text-muted text-sm">Unknown</span>}
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className={`text-xs px-1.5 py-0.5 rounded ${p.direction === 'supplier' ? 'bg-blue-50 text-blue-600' : 'bg-green-50 text-green-600'}`}>
                        {p.direction}
                      </span>
                      <span className="text-xs text-text-muted">{p.count} shipments</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-text-muted text-sm">No partner data available</p>
            )}
          </div>

          <div className="bg-white border border-border-light rounded-2xl p-5 shadow-sm">
            <h3 className="font-semibold text-text-primary mb-4 text-sm flex items-center gap-2">
              <Hash size={15} className="text-teal" /> Top Products (HS Codes)
            </h3>
            {top_hs_codes.length > 0 ? (
              <div className="space-y-3">
                {top_hs_codes.map((h, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-xs text-text-muted w-4">{i + 1}.</span>
                      <Link href={`/tools/hs-code?code=${h.hs_code}`} className="font-mono text-xs text-teal hover:underline flex-shrink-0">{h.hs_code}</Link>
                      <span className="text-xs text-text-secondary truncate">{h.description || '—'}</span>
                    </div>
                    <span className="text-xs text-text-muted flex-shrink-0">{h.count} shipments</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-text-muted text-sm">No product data available</p>
            )}
          </div>
        </div>

        {/* Recent shipments table */}
        <div className="bg-white border border-border-light rounded-2xl shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-border-light flex items-center justify-between">
            <h3 className="font-semibold text-text-primary text-sm flex items-center gap-2">
              <Package size={15} className="text-teal" /> Recent Shipments (Last 20)
            </h3>
            <Link href={`/tools/shipment-search?q=${encodeURIComponent(company.canonical_name)}`}
              className="text-xs text-teal hover:underline">View all →</Link>
          </div>
          {recent_shipments.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-xs text-text-muted uppercase tracking-wide border-b border-border-light bg-gray-50/50">
                    <th className="px-5 py-3 text-left font-medium">Date</th>
                    <th className="px-3 py-3 text-left font-medium">Dir</th>
                    <th className="px-3 py-3 text-left font-medium">Counterparty</th>
                    <th className="px-3 py-3 text-left font-medium">HS Code</th>
                    <th className="px-3 py-3 text-left font-medium hidden lg:table-cell">Port</th>
                    <th className="px-3 py-3 text-right font-medium hidden md:table-cell">Qty</th>
                    <th className="px-5 py-3 text-right font-medium">Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-light">
                  {recent_shipments.map(s => {
                    const counterparty = s.direction === 'import' ? s.exporter_name : s.importer_name;
                    const port = s.direction === 'import' ? s.port_of_discharge : s.port_of_loading;
                    return (
                      <tr key={s.id} className="hover:bg-gray-50/60 transition-colors">
                        <td className="px-5 py-3 text-text-secondary text-xs whitespace-nowrap">{formatDate(s.shipment_date)}</td>
                        <td className="px-3 py-3">
                          <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium ${s.direction === 'import' ? 'bg-blue-50 text-blue-700' : 'bg-green-50 text-green-700'}`}>
                            {s.direction === 'import' ? 'IMP' : 'EXP'}
                          </span>
                        </td>
                        <td className="px-3 py-3 max-w-[160px]">
                          {counterparty ? (
                            <Link href={`/company/${companyToSlug(counterparty)}`} className="text-text-primary hover:text-teal truncate block transition-colors text-xs font-medium">
                              {counterparty.length > 30 ? counterparty.substring(0, 30) + '…' : counterparty}
                            </Link>
                          ) : <span className="text-text-muted text-xs">—</span>}
                        </td>
                        <td className="px-3 py-3">
                          <Link href={`/tools/hs-code?code=${s.hs_code}`} className="font-mono text-xs text-teal hover:underline">{s.hs_code}</Link>
                        </td>
                        <td className="px-3 py-3 text-text-secondary text-xs hidden lg:table-cell">{port || '—'}</td>
                        <td className="px-3 py-3 text-right text-text-secondary text-xs hidden md:table-cell">
                          {s.quantity ? `${s.quantity.toLocaleString()} ${s.quantity_unit || ''}` : '—'}
                        </td>
                        <td className="px-5 py-3 text-right font-medium text-xs text-text-primary">{formatValue(s.declared_value_usd)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-12 text-center text-text-muted text-sm">
              <Building2 size={32} className="mx-auto mb-2 opacity-30" />
              No recent shipment records found
            </div>
          )}
        </div>

        {/* Data disclaimer */}
        <p className="mt-6 text-xs text-text-muted text-center">
          Data sourced from India customs Bill of Lading records. Updated monthly. For reference only.
        </p>
      </div>
    </div>
  );
}
