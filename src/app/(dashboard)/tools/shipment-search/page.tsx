'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Search, Filter, ChevronDown, ChevronLeft, ChevronRight,
  Download, ArrowUpRight, Lock, AlertCircle, Loader2, X,
  Building2, TrendingUp, Package,
} from 'lucide-react';
import { canAccessTool, type SubscriptionTier } from '@/lib/access-control';

interface Shipment {
  id: number;
  shipment_date: string;
  direction: 'import' | 'export';
  hs_code: string;
  hs_description?: string;
  importer_name?: string;
  exporter_name?: string;
  origin_country?: string;
  destination_country?: string;
  port_of_loading?: string;
  port_of_discharge?: string;
  quantity?: number;
  quantity_unit?: string;
  declared_value_usd?: number;
}

interface SearchState {
  q: string;
  hs_code: string;
  direction: 'import' | 'export' | 'all';
  country: string;
  port: string;
  date_from: string;
  date_to: string;
  sort: 'date_desc' | 'date_asc' | 'value_desc';
}

const INITIAL_SEARCH: SearchState = {
  q: '', hs_code: '', direction: 'all', country: '', port: '', date_from: '', date_to: '', sort: 'date_desc',
};

function formatValue(usd?: number) {
  if (!usd) return '—';
  if (usd >= 1_000_000) return `$${(usd / 1_000_000).toFixed(1)}M`;
  if (usd >= 1_000) return `$${(usd / 1_000).toFixed(0)}K`;
  return `$${usd.toFixed(0)}`;
}

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function companyToSlug(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

export default function ShipmentSearchPage() {
  const { data: session } = useSession();
  const router = useRouter();

  const user = session?.user as Record<string, unknown> | undefined;
  const tier = (user?.subscriptionTier as SubscriptionTier) || 'FREE';
  const email = user?.email as string | undefined;
  const isPro = canAccessTool(tier, 'shipment-search', email);

  const [search, setSearch] = useState<SearchState>(INITIAL_SEARCH);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<Shipment[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState('');
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const doSearch = useCallback(async (params: SearchState, pg: number) => {
    if (!params.q && !params.hs_code && !params.country && !params.port) return;

    setLoading(true);
    setError('');

    try {
      const qs = new URLSearchParams();
      if (params.q) qs.set('q', params.q);
      if (params.hs_code) qs.set('hs_code', params.hs_code);
      if (params.direction !== 'all') qs.set('direction', params.direction);
      if (params.country) qs.set('country', params.country);
      if (params.port) qs.set('port', params.port);
      if (params.date_from) qs.set('date_from', params.date_from);
      if (params.date_to) qs.set('date_to', params.date_to);
      qs.set('sort', params.sort);
      qs.set('page', String(pg));
      qs.set('limit', '25');

      const res = await fetch(`/api/shipments/search?${qs}`);
      const data = await res.json() as { shipments?: Shipment[]; total?: number; has_more?: boolean; error?: string };

      if (!res.ok) {
        setError(data.error || 'Search failed.');
        setResults([]);
        setTotal(0);
      } else {
        setResults(data.shipments || []);
        setTotal(data.total || 0);
        setHasMore(data.has_more || false);
      }
    } catch {
      setError('Search failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  // Debounced search on input change
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setPage(1);
      doSearch(search, 1);
    }, 400);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [search, doSearch]);

  function handlePageChange(newPage: number) {
    setPage(newPage);
    doSearch(search, newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function updateSearch(field: keyof SearchState, value: string) {
    setSearch(prev => ({ ...prev, [field]: value }));
  }

  const totalPages = Math.ceil(total / 25);

  // ── Pro gate ──
  if (!isPro) {
    return (
      <div className="min-h-screen bg-content-bg flex items-center justify-center p-6">
        <div className="max-w-lg w-full text-center">
          <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center mx-auto mb-6 shadow-lg">
            <Lock size={36} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-text-primary mb-3">Shipment Search — Pro Feature</h1>
          <p className="text-text-secondary mb-2">
            Search 600M+ India customs records, find real buyers, and track competitor imports.
          </p>
          <p className="text-text-secondary mb-6 text-sm">Requires <strong>Pro plan</strong> (₹2,999/month)</p>
          <div className="grid grid-cols-1 gap-3 text-left mb-8 bg-white border border-border-light rounded-2xl p-5">
            {[
              'Company shipment history — full import/export record',
              'Competitor intelligence — see who your rivals buy from',
              'HS code search — every shipment under any product category',
              'Price benchmarking from real declared customs values',
              'Port & route analysis',
              'Competitor monitoring alerts',
            ].map(f => (
              <div key={f} className="flex items-center gap-2.5 text-sm text-text-primary">
                <div className="w-1.5 h-1.5 rounded-full bg-teal flex-shrink-0" />
                {f}
              </div>
            ))}
          </div>
          <Link href="/pricing" className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-teal to-teal-dark text-white font-semibold rounded-xl hover:opacity-90 transition-opacity">
            Upgrade to Pro <ArrowUpRight size={16} />
          </Link>
          <p className="mt-3 text-xs text-text-muted">
            Already Pro? <button onClick={() => router.refresh()} className="text-teal underline">Refresh session</button>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-content-bg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Header */}
        <div className="mb-6">
          <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-sm text-text-secondary hover:text-teal mb-4 transition-colors">
            <ChevronLeft size={16} /> Back to Dashboard
          </Link>
          <h1 className="text-2xl font-bold text-text-primary flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-teal to-teal-dark flex items-center justify-center">
              <Search size={18} className="text-white" />
            </div>
            Shipment Search
          </h1>
          <p className="text-text-secondary mt-1 text-sm">Search 600M+ India import &amp; export customs records</p>
        </div>

        {/* Search bar */}
        <div className="bg-white border border-border-light rounded-2xl p-4 mb-4 shadow-sm">
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
              <input
                type="text"
                value={search.q}
                onChange={e => updateSearch('q', e.target.value)}
                placeholder="कंपनी का नाम, HS कोड, या उत्पाद खोजें... (Company name, HS code, or product)"
                className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-border-light rounded-xl text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-teal focus:bg-white transition-colors"
              />
              {search.q && (
                <button onClick={() => updateSearch('q', '')} className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary">
                  <X size={16} />
                </button>
              )}
            </div>
            <button
              onClick={() => setFiltersOpen(v => !v)}
              className={`flex items-center gap-2 px-4 py-3 rounded-xl border text-sm font-medium transition-colors ${filtersOpen ? 'bg-teal text-white border-teal' : 'bg-white text-text-secondary border-border-light hover:border-teal hover:text-teal'}`}
            >
              <Filter size={16} />
              Filters
              <ChevronDown size={14} className={`transition-transform ${filtersOpen ? 'rotate-180' : ''}`} />
            </button>
          </div>

          {/* Collapsible filters */}
          {filtersOpen && (
            <div className="mt-4 pt-4 border-t border-border-light grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              <div>
                <label className="block text-xs text-text-muted mb-1">Direction</label>
                <select value={search.direction} onChange={e => updateSearch('direction', e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 border border-border-light rounded-lg text-sm text-text-primary focus:outline-none focus:border-teal">
                  <option value="all">All</option>
                  <option value="import">Import</option>
                  <option value="export">Export</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-text-muted mb-1">HS Code</label>
                <input type="text" value={search.hs_code} onChange={e => updateSearch('hs_code', e.target.value)}
                  placeholder="e.g. 1006" className="w-full px-3 py-2 bg-gray-50 border border-border-light rounded-lg text-sm text-text-primary focus:outline-none focus:border-teal" />
              </div>
              <div>
                <label className="block text-xs text-text-muted mb-1">Country</label>
                <input type="text" value={search.country} onChange={e => updateSearch('country', e.target.value)}
                  placeholder="e.g. China" className="w-full px-3 py-2 bg-gray-50 border border-border-light rounded-lg text-sm text-text-primary focus:outline-none focus:border-teal" />
              </div>
              <div>
                <label className="block text-xs text-text-muted mb-1">Port</label>
                <input type="text" value={search.port} onChange={e => updateSearch('port', e.target.value)}
                  placeholder="e.g. JNPT" className="w-full px-3 py-2 bg-gray-50 border border-border-light rounded-lg text-sm text-text-primary focus:outline-none focus:border-teal" />
              </div>
              <div>
                <label className="block text-xs text-text-muted mb-1">Date From</label>
                <input type="date" value={search.date_from} onChange={e => updateSearch('date_from', e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 border border-border-light rounded-lg text-sm text-text-primary focus:outline-none focus:border-teal" />
              </div>
              <div>
                <label className="block text-xs text-text-muted mb-1">Sort By</label>
                <select value={search.sort} onChange={e => updateSearch('sort', e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 border border-border-light rounded-lg text-sm text-text-primary focus:outline-none focus:border-teal">
                  <option value="date_desc">Newest First</option>
                  <option value="date_asc">Oldest First</option>
                  <option value="value_desc">Highest Value</option>
                </select>
              </div>
            </div>
          )}
        </div>

        {/* Results */}
        <div className="bg-white border border-border-light rounded-2xl shadow-sm overflow-hidden">
          {/* Results header */}
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-border-light bg-gray-50/50">
            <div className="text-sm text-text-secondary">
              {loading ? (
                <span className="flex items-center gap-2"><Loader2 size={14} className="animate-spin" /> Searching…</span>
              ) : total > 0 ? (
                <span>Showing <strong className="text-text-primary">{((page - 1) * 25) + 1}–{Math.min(page * 25, total)}</strong> of <strong className="text-text-primary">{total.toLocaleString()}</strong> results</span>
              ) : (results.length === 0 && !error) ? (
                <span className="text-text-muted">Enter a company name, HS code, or product to search</span>
              ) : null}
            </div>
            {total > 0 && (
              <button className="flex items-center gap-1.5 text-xs text-text-secondary hover:text-teal border border-border-light hover:border-teal rounded-lg px-3 py-1.5 transition-colors">
                <Download size={13} /> Export CSV
              </button>
            )}
          </div>

          {/* Error state */}
          {error && (
            <div className="flex items-center gap-3 p-5 text-red-600 bg-red-50">
              <AlertCircle size={18} />
              <span className="text-sm">{error}</span>
            </div>
          )}

          {/* Empty state */}
          {!loading && !error && results.length === 0 && (search.q || search.hs_code) && (
            <div className="text-center py-16 text-text-secondary">
              <Package size={40} className="mx-auto mb-3 opacity-30" />
              <p className="font-medium">No shipments found</p>
              <p className="text-sm mt-1">Try a broader search term or check the spelling. / ब्रॉड सर्च करें।</p>
            </div>
          )}

          {/* Loading skeleton */}
          {loading && (
            <div className="divide-y divide-border-light">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="px-5 py-4 flex gap-4 animate-pulse">
                  <div className="w-20 h-4 bg-gray-200 rounded" />
                  <div className="w-6 h-4 bg-gray-200 rounded" />
                  <div className="flex-1 h-4 bg-gray-200 rounded" />
                  <div className="flex-1 h-4 bg-gray-200 rounded" />
                  <div className="w-16 h-4 bg-gray-200 rounded" />
                  <div className="w-16 h-4 bg-gray-200 rounded" />
                </div>
              ))}
            </div>
          )}

          {/* Results table */}
          {!loading && results.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-xs text-text-muted uppercase tracking-wide border-b border-border-light">
                    <th className="px-5 py-3 text-left font-medium">Date</th>
                    <th className="px-3 py-3 text-left font-medium">Dir</th>
                    <th className="px-3 py-3 text-left font-medium">Importer</th>
                    <th className="px-3 py-3 text-left font-medium">Exporter</th>
                    <th className="px-3 py-3 text-left font-medium">HS Code</th>
                    <th className="px-3 py-3 text-left font-medium hidden lg:table-cell">Description</th>
                    <th className="px-3 py-3 text-right font-medium hidden md:table-cell">Qty</th>
                    <th className="px-5 py-3 text-right font-medium">Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-light">
                  {results.map(s => (
                    <tr key={s.id} className="hover:bg-gray-50/60 transition-colors">
                      <td className="px-5 py-3.5 text-text-secondary whitespace-nowrap text-xs">
                        {formatDate(s.shipment_date)}
                      </td>
                      <td className="px-3 py-3.5">
                        <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium ${s.direction === 'import' ? 'bg-blue-50 text-blue-700' : 'bg-green-50 text-green-700'}`}>
                          {s.direction === 'import' ? 'IMP' : 'EXP'}
                        </span>
                      </td>
                      <td className="px-3 py-3.5 max-w-[160px]">
                        {s.importer_name ? (
                          <Link href={`/company/${companyToSlug(s.importer_name)}`}
                            className="text-text-primary hover:text-teal truncate block font-medium transition-colors">
                            {s.importer_name.length > 28 ? s.importer_name.substring(0, 28) + '…' : s.importer_name}
                          </Link>
                        ) : <span className="text-text-muted">—</span>}
                      </td>
                      <td className="px-3 py-3.5 max-w-[160px]">
                        {s.exporter_name ? (
                          <Link href={`/company/${companyToSlug(s.exporter_name)}`}
                            className="text-text-secondary hover:text-teal truncate block transition-colors">
                            {s.exporter_name.length > 28 ? s.exporter_name.substring(0, 28) + '…' : s.exporter_name}
                          </Link>
                        ) : <span className="text-text-muted">—</span>}
                      </td>
                      <td className="px-3 py-3.5">
                        <Link href={`/tools/hs-code?code=${s.hs_code}`}
                          className="font-mono text-xs text-teal hover:underline">
                          {s.hs_code}
                        </Link>
                      </td>
                      <td className="px-3 py-3.5 text-text-secondary text-xs hidden lg:table-cell max-w-[180px]">
                        <span className="truncate block">{s.hs_description || '—'}</span>
                      </td>
                      <td className="px-3 py-3.5 text-right text-text-secondary text-xs hidden md:table-cell">
                        {s.quantity ? `${s.quantity.toLocaleString()} ${s.quantity_unit || ''}` : '—'}
                      </td>
                      <td className="px-5 py-3.5 text-right font-medium text-text-primary">
                        {formatValue(s.declared_value_usd)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-5 py-4 border-t border-border-light">
              <button
                onClick={() => handlePageChange(page - 1)}
                disabled={page <= 1}
                className="flex items-center gap-1.5 text-sm text-text-secondary hover:text-teal disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft size={16} /> Previous
              </button>
              <span className="text-sm text-text-secondary">
                Page <strong>{page}</strong> of <strong>{totalPages}</strong>
              </span>
              <button
                onClick={() => handlePageChange(page + 1)}
                disabled={!hasMore}
                className="flex items-center gap-1.5 text-sm text-text-secondary hover:text-teal disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                Next <ChevronRight size={16} />
              </button>
            </div>
          )}
        </div>

        {/* Footer hint */}
        <div className="mt-6 flex flex-wrap items-center gap-4 text-xs text-text-muted">
          <span className="flex items-center gap-1.5"><Building2 size={12} /> Click any company name to view its full trade profile</span>
          <span className="flex items-center gap-1.5"><TrendingUp size={12} /> Click any HS code to open HS Code Classifier</span>
        </div>
      </div>
    </div>
  );
}
