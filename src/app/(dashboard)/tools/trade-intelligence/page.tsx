'use client';

import { useState, useCallback, useEffect } from 'react';
import Image from 'next/image';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend,
} from 'recharts';

// ── Types ─────────────────────────────────────────────────────────────────────
interface ComtradeRecord {
  flowCode?: string;
  partnerCode?: number;
  partnerDesc?: string;
  cmdCode?: string;
  cmdDesc?: string;
  primaryValue?: number;
  qty?: number | null;
  qtyUnitAbbr?: string | null;
}

// ── Countries & Years ─────────────────────────────────────────────────────────
const COUNTRIES = [
  { code: '0',   name: 'World (All Partners)' },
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
];
// Fallback list (dynamically replaced by /api/comtrade/available-years on mount)
const FALLBACK_LATEST = new Date().getFullYear() - 1;
const FALLBACK_YEARS = Array.from({ length: 5 }, (_, i) => String(FALLBACK_LATEST - i));

// Shared hook: fetch available Comtrade years once, cache in module scope.
type AvailableYearsState = {
  years: string[];
  latestYear: string;
  lastChecked: string | null;
  loaded: boolean;
};
let _yearsCache: AvailableYearsState | null = null;
let _yearsPromise: Promise<AvailableYearsState> | null = null;

function useAvailableYears(): AvailableYearsState {
  const [state, setState] = useState<AvailableYearsState>(
    _yearsCache ?? {
      years: FALLBACK_YEARS,
      latestYear: String(FALLBACK_LATEST),
      lastChecked: null,
      loaded: false,
    }
  );
  useEffect(() => {
    if (_yearsCache) {
      setState(_yearsCache);
      return;
    }
    if (!_yearsPromise) {
      _yearsPromise = fetch('/api/comtrade/available-years')
        .then(r => r.ok ? r.json() : Promise.reject(new Error('fetch failed')))
        .then(j => {
          const years: string[] = Array.isArray(j.availableYears)
            ? j.availableYears.map((n: number) => String(n))
            : FALLBACK_YEARS;
          const latestYear = String(j.latestYear ?? years[0] ?? FALLBACK_LATEST);
          const next: AvailableYearsState = {
            years,
            latestYear,
            lastChecked: j.lastChecked ?? null,
            loaded: true,
          };
          _yearsCache = next;
          return next;
        })
        .catch(() => {
          const fb: AvailableYearsState = {
            years: FALLBACK_YEARS,
            latestYear: String(FALLBACK_LATEST),
            lastChecked: null,
            loaded: true,
          };
          _yearsCache = fb;
          return fb;
        });
    }
    _yearsPromise.then(setState);
  }, []);
  return state;
}

function formatRelative(iso: string | null): string {
  if (!iso) return '';
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return '';
  const diffMs = Date.now() - then;
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}
function formatRelativeHi(iso: string | null): string {
  if (!iso) return '';
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return '';
  const diffMs = Date.now() - then;
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'अभी';
  if (mins < 60) return `${mins} मिनट पहले`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} घंटे पहले`;
  const days = Math.floor(hours / 24);
  return `${days} दिन पहले`;
}

// ── Formatting helpers ─────────────────────────────────────────────────────────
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
function FlowBadge({ code }: { code?: string }) {
  const isExport = code === 'X' || code === 'RX';
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${isExport ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
      {isExport ? '↑ Export' : '↓ Import'}
    </span>
  );
}

// ── Shared UI ─────────────────────────────────────────────────────────────────
function Spinner() {
  return (
    <div className="flex justify-center items-center py-16">
      <div className="w-10 h-10 border-4 border-teal/30 border-t-teal rounded-full animate-spin" />
    </div>
  );
}
function ErrBox({ msg }: { msg: string }) {
  return <div className="mt-4 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">⚠️ {msg}</div>;
}
function NoData() {
  return <div className="text-center py-12 text-text-secondary text-sm">No data returned. Try different parameters or a different year.</div>;
}

// ─────────────────────────────────────────────────────────────────────────────
// TOOL 1 – Trade Data Search
// ─────────────────────────────────────────────────────────────────────────────
function TradeSearch() {
  const { years: YEARS, latestYear } = useAvailableYears();
  const [reporterCode, setReporterCode] = useState('699');
  const [partnerCode, setPartnerCode]   = useState('0');
  const [cmdCode, setCmdCode]           = useState('TOTAL');
  const [year, setYear]                 = useState(latestYear);
  // Keep year in sync once latest year resolves.
  useEffect(() => { setYear(prev => (prev === String(FALLBACK_LATEST) ? latestYear : prev)); }, [latestYear]);
  const [loading, setLoading]           = useState(false);
  const [error, setError]               = useState('');
  const [records, setRecords]           = useState<ComtradeRecord[]>([]);
  const [fetched, setFetched]           = useState(false);

  const search = useCallback(async () => {
    setLoading(true); setError(''); setRecords([]); setFetched(false);
    try {
      const p = new URLSearchParams({ type: 'search', year, reporterCode, partnerCode, cmdCode: cmdCode || 'TOTAL' });
      const res = await fetch(`/api/comtrade?${p}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'API error');
      setRecords(json.data || []);
    } catch (e) { setError(e instanceof Error ? e.message : 'Failed'); }
    finally { setLoading(false); setFetched(true); }
  }, [year, reporterCode, partnerCode, cmdCode]);

  const chartData = records
    .filter(r => (r.primaryValue ?? 0) > 0)
    .sort((a, b) => (b.primaryValue ?? 0) - (a.primaryValue ?? 0))
    .slice(0, 10)
    .map(r => ({ name: (r.partnerDesc || r.cmdDesc || '—').slice(0, 14), value: Math.round((r.primaryValue ?? 0) / 1e6) }));

  return (
    <div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Reporter Country', value: reporterCode, set: setReporterCode, options: COUNTRIES.filter(c => c.code !== '0') },
          { label: 'Partner Country',  value: partnerCode,  set: setPartnerCode,  options: COUNTRIES },
        ].map(({ label, value, set, options }) => (
          <div key={label}>
            <label className="block text-xs font-semibold text-text-secondary mb-1">{label}</label>
            <select value={value} onChange={e => set(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal/40">
              {options.map(c => <option key={c.code} value={c.code}>{c.name}</option>)}
            </select>
          </div>
        ))}
        <div>
          <label className="block text-xs font-semibold text-text-secondary mb-1">HS Code (optional)</label>
          <input value={cmdCode} onChange={e => setCmdCode(e.target.value)} placeholder="e.g. 6205 or TOTAL"
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal/40" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-text-secondary mb-1" data-en="Year" data-hi="वर्ष">Year</label>
          <select value={year} onChange={e => setYear(e.target.value)}
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal/40">
            <option value={latestYear} data-en={`Latest Available (${latestYear})`} data-hi={`नवीनतम उपलब्ध (${latestYear})`}>
              Latest Available ({latestYear})
            </option>
            {YEARS.filter(y => y !== latestYear).map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
      </div>
      <button onClick={search} disabled={loading}
        className="px-6 py-2.5 bg-teal text-white rounded-xl font-semibold text-sm hover:bg-teal/90 disabled:opacity-50 transition-colors">
        {loading ? 'Fetching…' : '🔍 Get Trade Data'}
      </button>

      {loading && <Spinner />}
      {error && <ErrBox msg={error} />}
      {!loading && fetched && records.length === 0 && !error && <NoData />}

      {records.length > 0 && (
        <div className="mt-6 space-y-6">
          {chartData.length > 0 && (
            <div className="bg-gray-50 rounded-2xl p-4">
              <p className="text-xs font-semibold text-text-secondary mb-3">Top Results — Trade Value (USD Million)</p>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip formatter={(v) => [`$${v ?? 0}M`, "Trade Value"]} />
                  <Bar dataKey="value" fill="#14b8a6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
          <div className="overflow-x-auto rounded-xl border border-gray-100">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-text-secondary text-xs font-semibold">
                <tr>
                  {['Flow', 'Partner', 'HS / Commodity', 'Trade Value', 'INR', 'Qty'].map(h => (
                    <th key={h} className={`px-4 py-3 ${h === 'Flow' || h === 'Partner' || h === 'HS / Commodity' ? 'text-left' : 'text-right'}`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {records.slice(0, 100).map((r, i) => (
                  <tr key={i} className="hover:bg-gray-50/50">
                    <td className="px-4 py-3"><FlowBadge code={r.flowCode} /></td>
                    <td className="px-4 py-3 font-medium">{r.partnerDesc || '—'}</td>
                    <td className="px-4 py-3 text-text-secondary">
                      <span className="font-mono text-xs bg-gray-100 px-1.5 py-0.5 rounded mr-1">{r.cmdCode}</span>
                      {r.cmdDesc?.slice(0, 35)}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold">{r.primaryValue ? fmtUSD(r.primaryValue) : '—'}</td>
                    <td className="px-4 py-3 text-right text-orange-500 text-xs">{r.primaryValue ? fmtINR(r.primaryValue) : '—'}</td>
                    <td className="px-4 py-3 text-right text-text-secondary text-xs">
                      {r.qty ? `${r.qty.toLocaleString('en-IN')} ${r.qtyUnitAbbr || ''}` : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {records.length > 100 && <p className="text-center text-xs text-text-secondary py-2">Showing 100 of {records.length} records</p>}
          </div>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// TOOL 2 – HS Code Analysis
// ─────────────────────────────────────────────────────────────────────────────
function HSCodeAnalysis() {
  const { latestYear } = useAvailableYears();
  const [hsCode, setHsCode]           = useState('');
  const [loading, setLoading]         = useState(false);
  const [error, setError]             = useState('');
  const [yearlyData, setYearlyData]   = useState<{ year: string; data: ComtradeRecord[] }[]>([]);
  const [topPartners, setTopPartners] = useState<ComtradeRecord[]>([]);
  const [fetched, setFetched]         = useState(false);

  const lookup = useCallback(async () => {
    if (!hsCode.trim()) { setError('Enter an HS code'); return; }
    setLoading(true); setError(''); setYearlyData([]); setTopPartners([]); setFetched(false);
    try {
      const res = await fetch(`/api/comtrade?type=hs-lookup&hsCode=${encodeURIComponent(hsCode.trim())}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'API error');
      setYearlyData(json.yearlyData || []);
      setTopPartners(json.topPartners || []);
    } catch (e) { setError(e instanceof Error ? e.message : 'Failed'); }
    finally { setLoading(false); setFetched(true); }
  }, [hsCode]);

  const yoyChart = yearlyData.map(({ year, data }) => ({
    year,
    exports: Math.round(data.filter(r => r.flowCode === 'X').reduce((s, r) => s + (r.primaryValue ?? 0), 0) / 1e6),
    imports: Math.round(data.filter(r => r.flowCode === 'M').reduce((s, r) => s + (r.primaryValue ?? 0), 0) / 1e6),
  }));

  const top5 = topPartners
    .filter(r => r.partnerCode !== 0 && (r.primaryValue ?? 0) > 0)
    .sort((a, b) => (b.primaryValue ?? 0) - (a.primaryValue ?? 0))
    .slice(0, 5);

  return (
    <div>
      <div className="flex gap-3 mb-6">
        <input value={hsCode} onChange={e => setHsCode(e.target.value)} onKeyDown={e => e.key === 'Enter' && lookup()}
          placeholder="Enter HS Code — e.g. 6205, 0901, 8471"
          className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal/40" />
        <button onClick={lookup} disabled={loading}
          className="px-6 py-2.5 bg-teal text-white rounded-xl font-semibold text-sm hover:bg-teal/90 disabled:opacity-50 transition-colors">
          {loading ? 'Looking up…' : '🔎 Analyse'}
        </button>
      </div>

      {loading && <Spinner />}
      {error && <ErrBox msg={error} />}
      {!loading && fetched && yearlyData.length === 0 && !error && <NoData />}

      {yearlyData.length > 0 && (
        <div className="space-y-6">
          <div className="bg-gray-50 rounded-2xl p-4">
            <p className="text-xs font-semibold text-text-secondary mb-3">Year-over-Year — HS {hsCode} India Trade (USD Million)</p>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={yoyChart}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="year" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip formatter={(v) => [`$${v ?? 0}M`]} />
                <Legend />
                <Bar dataKey="exports" name="Exports ↑" fill="#14b8a6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="imports" name="Imports ↓" fill="#f97316" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {yoyChart.map(({ year, exports, imports }) => (
              <div key={year} className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm">
                <p className="text-xs font-bold text-text-secondary mb-3">{year}</p>
                <div className="flex justify-between">
                  <div>
                    <p className="text-sm font-semibold text-green-600">{fmtUSD(exports * 1e6)}</p>
                    <p className="text-xs text-text-secondary">Exports</p>
                    <p className="text-xs text-orange-500">{fmtINR(exports * 1e6)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-blue-600">{fmtUSD(imports * 1e6)}</p>
                    <p className="text-xs text-text-secondary">Imports</p>
                    <p className="text-xs text-orange-500">{fmtINR(imports * 1e6)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {top5.length > 0 && (
            <div>
              <p
                className="text-sm font-semibold text-text-primary mb-3"
                data-en={`Top 5 Trading Partners (${latestYear})`}
                data-hi={`शीर्ष 5 व्यापारिक भागीदार (${latestYear})`}
              >
                Top 5 Trading Partners ({latestYear})
              </p>
              <div className="space-y-2">
                {top5.map((r, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                    <span className="w-6 h-6 bg-teal text-white rounded-full text-xs font-bold flex items-center justify-center flex-shrink-0">{i + 1}</span>
                    <div className="flex-1">
                      <p className="text-sm font-medium">{r.partnerDesc}</p>
                      <FlowBadge code={r.flowCode} />
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold">{fmtUSD(r.primaryValue ?? 0)}</p>
                      <p className="text-xs text-orange-500">{fmtINR(r.primaryValue ?? 0)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// TOOL 3 – Country Trade Profile
// ─────────────────────────────────────────────────────────────────────────────
function CountryProfile() {
  const { years: YEARS, latestYear } = useAvailableYears();
  const [countryCode, setCountryCode]     = useState('156');
  const [year, setYear]                   = useState(latestYear);
  useEffect(() => { setYear(prev => (prev === String(FALLBACK_LATEST) ? latestYear : prev)); }, [latestYear]);
  const [loading, setLoading]             = useState(false);
  const [error, setError]                 = useState('');
  const [bilateral, setBilateral]         = useState<ComtradeRecord[]>([]);
  const [topCommodities, setTopComs]      = useState<ComtradeRecord[]>([]);
  const [fetched, setFetched]             = useState(false);

  const load = useCallback(async () => {
    setLoading(true); setError(''); setBilateral([]); setTopComs([]); setFetched(false);
    try {
      const p = new URLSearchParams({ type: 'country-profile', countryCode, year });
      const res = await fetch(`/api/comtrade?${p}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'API error');
      setBilateral(json.bilateral || []);
      setTopComs(json.topCommodities || []);
    } catch (e) { setError(e instanceof Error ? e.message : 'Failed'); }
    finally { setLoading(false); setFetched(true); }
  }, [countryCode, year]);

  const exp = bilateral.filter(r => r.flowCode === 'X').reduce((s, r) => s + (r.primaryValue ?? 0), 0);
  const imp = bilateral.filter(r => r.flowCode === 'M').reduce((s, r) => s + (r.primaryValue ?? 0), 0);
  const balance = exp - imp;

  const cmdsChart = topCommodities
    .filter(r => r.flowCode === 'X' && (r.primaryValue ?? 0) > 0)
    .sort((a, b) => (b.primaryValue ?? 0) - (a.primaryValue ?? 0))
    .slice(0, 8)
    .map(r => ({ name: (r.cmdDesc || r.cmdCode || '—').slice(0, 18), value: Math.round((r.primaryValue ?? 0) / 1e6) }));

  const selectedCountry = COUNTRIES.find(c => c.code === countryCode);

  return (
    <div>
      <div className="flex flex-wrap gap-3 mb-6">
        <div className="flex-1 min-w-48">
          <label className="block text-xs font-semibold text-text-secondary mb-1">Partner Country</label>
          <select value={countryCode} onChange={e => setCountryCode(e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal/40">
            {COUNTRIES.filter(c => c.code !== '0' && c.code !== '699').map(c => (
              <option key={c.code} value={c.code}>{c.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-text-secondary mb-1" data-en="Year" data-hi="वर्ष">Year</label>
          <select value={year} onChange={e => setYear(e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal/40">
            <option value={latestYear} data-en={`Latest Available (${latestYear})`} data-hi={`नवीनतम उपलब्ध (${latestYear})`}>
              Latest Available ({latestYear})
            </option>
            {YEARS.filter(y => y !== latestYear).map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
        <div className="flex items-end">
          <button onClick={load} disabled={loading}
            className="px-6 py-2.5 bg-teal text-white rounded-xl font-semibold text-sm hover:bg-teal/90 disabled:opacity-50 transition-colors">
            {loading ? 'Loading…' : '🌍 Load Profile'}
          </button>
        </div>
      </div>

      {loading && <Spinner />}
      {error && <ErrBox msg={error} />}
      {!loading && fetched && bilateral.length === 0 && !error && <NoData />}

      {bilateral.length > 0 && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-green-50 border border-green-100 rounded-2xl p-4">
              <p className="text-xs font-semibold text-green-600 mb-1">↑ India Exports to {selectedCountry?.name}</p>
              <p className="text-xl font-bold text-green-700">{fmtUSD(exp)}</p>
              <p className="text-sm text-green-600">{fmtINR(exp)}</p>
            </div>
            <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4">
              <p className="text-xs font-semibold text-blue-600 mb-1">↓ India Imports from {selectedCountry?.name}</p>
              <p className="text-xl font-bold text-blue-700">{fmtUSD(imp)}</p>
              <p className="text-sm text-blue-600">{fmtINR(imp)}</p>
            </div>
            <div className={`rounded-2xl p-4 border ${balance >= 0 ? 'bg-teal/5 border-teal/20' : 'bg-red-50 border-red-100'}`}>
              <p className={`text-xs font-semibold mb-1 ${balance >= 0 ? 'text-teal' : 'text-red-600'}`}>
                {balance >= 0 ? '✅ Trade Surplus' : '⚠️ Trade Deficit'}
              </p>
              <p className={`text-xl font-bold ${balance >= 0 ? 'text-teal' : 'text-red-700'}`}>{fmtUSD(Math.abs(balance))}</p>
              <p className={`text-sm ${balance >= 0 ? 'text-teal' : 'text-red-600'}`}>{fmtINR(Math.abs(balance))}</p>
            </div>
          </div>

          {cmdsChart.length > 0 && (
            <div className="bg-gray-50 rounded-2xl p-4">
              <p className="text-xs font-semibold text-text-secondary mb-3">Top Export Commodities to {selectedCountry?.name} — {year} (USD Million)</p>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={cmdsChart} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis type="number" tick={{ fontSize: 10 }} />
                  <YAxis type="category" dataKey="name" width={130} tick={{ fontSize: 10 }} />
                  <Tooltip formatter={(v) => [`$${v ?? 0}M`, "Export Value"]} />
                  <Bar dataKey="value" fill="#14b8a6" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          <div className="overflow-x-auto rounded-xl border border-gray-100">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-text-secondary text-xs font-semibold">
                <tr>
                  {['Flow', 'HS Code', 'Commodity', 'Trade Value (USD)', 'INR Equivalent'].map(h => (
                    <th key={h} className={`px-4 py-3 ${h.startsWith('Trade') || h.startsWith('INR') ? 'text-right' : 'text-left'}`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {topCommodities
                  .filter(r => (r.primaryValue ?? 0) > 0)
                  .sort((a, b) => (b.primaryValue ?? 0) - (a.primaryValue ?? 0))
                  .slice(0, 20)
                  .map((r, i) => (
                    <tr key={i} className="hover:bg-gray-50/50">
                      <td className="px-4 py-3"><FlowBadge code={r.flowCode} /></td>
                      <td className="px-4 py-3 font-mono text-xs">{r.cmdCode}</td>
                      <td className="px-4 py-3 text-text-secondary">{r.cmdDesc?.slice(0, 50)}</td>
                      <td className="px-4 py-3 text-right font-semibold">{fmtUSD(r.primaryValue ?? 0)}</td>
                      <td className="px-4 py-3 text-right text-orange-500 text-xs">{fmtINR(r.primaryValue ?? 0)}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main Page
// ─────────────────────────────────────────────────────────────────────────────
const TABS = [
  { id: 'search',  label: '📊 Trade Data Search' },
  { id: 'hs',      label: '🔢 HS Code Analysis' },
  { id: 'country', label: '🌍 Country Profile' },
];

export default function TradeIntelligencePage() {
  const [activeTab, setActiveTab] = useState('search');
  const { latestYear, lastChecked } = useAvailableYears();
  const relEn = formatRelative(lastChecked);
  const relHi = formatRelativeHi(lastChecked);

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-start gap-4 mb-8">
          <div className="w-14 h-14 bg-teal/10 rounded-2xl flex items-center justify-center flex-shrink-0">
            <Image src="/icons/3d/trade-intel.png" alt="Trade Intelligence" width={44} height={44} className="object-contain" />
          </div>
          <div>
            <div className="flex items-center flex-wrap gap-2 mb-1">
              <h1
                className="text-2xl font-heading font-bold text-text-primary"
                data-en="Trade Intelligence Dashboard"
                data-hi="व्यापार इंटेलिजेंस डैशबोर्ड"
              >
                Trade Intelligence Dashboard
              </h1>
              <span
                className="px-2 py-0.5 bg-teal/10 text-teal text-xs font-semibold rounded-full"
                data-en="Live UN Comtrade Data"
                data-hi="लाइव UN Comtrade डेटा"
              >
                Live UN Comtrade Data
              </span>
              <span
                className="px-2 py-0.5 bg-blue-50 text-blue-700 text-xs font-semibold rounded-full border border-blue-100"
                title={lastChecked ? new Date(lastChecked).toLocaleString() : ''}
                data-en={`Data through ${latestYear}${relEn ? ` · Updated ${relEn}` : ''}`}
                data-hi={`${latestYear} तक का डेटा${relHi ? ` · अपडेट ${relHi}` : ''}`}
              >
                {`Data through ${latestYear}${relEn ? ` · Updated ${relEn}` : ''}`}
              </span>
            </div>
            <p className="text-text-secondary text-sm">Real-time trade statistics from the UN Comtrade database — search by country, HS code, and year</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
          {TABS.map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className={`flex-shrink-0 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                activeTab === tab.id ? 'bg-teal text-white shadow-sm' : 'bg-white text-text-secondary border border-gray-200 hover:border-teal/40 hover:text-teal'
              }`}>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          {activeTab === 'search'  && <TradeSearch />}
          {activeTab === 'hs'      && <HSCodeAnalysis />}
          {activeTab === 'country' && <CountryProfile />}
        </div>

        <p className="text-center text-xs text-text-secondary mt-4">
          Source: UN Comtrade Database · Cached 24h to save API quota · INR values at ₹83/USD
        </p>
      </div>
    </div>
  );
}
