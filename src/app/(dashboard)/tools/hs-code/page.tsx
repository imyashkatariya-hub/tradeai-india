'use client';

import ToolPage from '@/components/tools/ToolPage';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { Building2, Lock, ArrowUpRight, Loader2 } from 'lucide-react';
import { canAccessTool, type SubscriptionTier } from '@/lib/access-control';

interface CompanyBasic {
  id: number;
  canonical_name: string;
  total_shipments: number;
  city?: string;
  slug: string;
}

function extractHSCode(result: string): string | null {
  // Try common patterns like "1006.30.20" or "1006.30" or "ITC-HS 1006.30.20"
  const patterns = [
    /ITC-HS\s*([0-9]{4}\.[0-9]{2}(?:\.[0-9]{2})?)/i,
    /HS\s*[Cc]ode[:\s]+([0-9]{4}(?:\.[0-9]{2}(?:\.[0-9]{2})?)?)/i,
    /\b([0-9]{4}\.[0-9]{2}(?:\.[0-9]{2})?)\b/,
    /\b([0-9]{8})\b/,
  ];
  for (const p of patterns) {
    const m = result.match(p);
    if (m) return m[1];
  }
  return null;
}

function HSCodeCompaniesSection({ result }: { result: string }) {
  const { data: session } = useSession();
  const user = session?.user as Record<string, unknown> | undefined;
  const tier = (user?.subscriptionTier as SubscriptionTier) || 'FREE';
  const email = user?.email as string | undefined;
  const isPro = canAccessTool(tier, 'shipment-search', email);

  const [importers, setImporters] = useState<CompanyBasic[]>([]);
  const [exporters, setExporters] = useState<CompanyBasic[]>([]);
  const [loading, setLoading] = useState(false);
  const [hsCode, setHsCode] = useState<string | null>(null);
  const [locked, setLocked] = useState(false);

  useEffect(() => {
    const code = extractHSCode(result);
    if (!code) return;
    setHsCode(code);
    setLoading(true);

    fetch(`/api/hs-code/${encodeURIComponent(code)}/companies`)
      .then(r => r.json())
      .then((data: { locked?: boolean; importers?: CompanyBasic[]; exporters?: CompanyBasic[] }) => {
        if (data.locked) {
          setLocked(true);
        } else {
          setImporters(data.importers || []);
          setExporters(data.exporters || []);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [result]);

  if (!hsCode || loading) {
    if (loading) {
      return (
        <div className="mt-4 flex items-center gap-2 text-sm text-text-muted">
          <Loader2 size={14} className="animate-spin" />
          Loading companies trading this HS code…
        </div>
      );
    }
    return null;
  }

  return (
    <div className="mt-5 border border-border-light rounded-xl overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 bg-gray-50/60 border-b border-border-light">
        <div className="flex items-center gap-2 text-sm font-semibold text-text-primary">
          <Building2 size={15} className="text-teal" />
          Companies trading HS {hsCode} in India
        </div>
        {isPro && (
          <Link href={`/tools/shipment-search?hs_code=${hsCode}`}
            className="text-xs text-teal hover:underline">View all →</Link>
        )}
      </div>

      {locked || !isPro ? (
        /* Locked teaser for Free/Starter */
        <div className="px-4 py-5 flex flex-col sm:flex-row items-center gap-4">
          <div className="flex-1">
            <p className="text-sm text-text-secondary mb-1 flex items-center gap-1.5">
              <Lock size={13} className="text-amber-500" />
              <strong>Pro Feature</strong> — See real companies importing and exporting this HS code
            </p>
            <div className="mt-3 space-y-2">
              {['████████████ — 47 shipments', '██████████ — 23 shipments', '███████████████ — 18 shipments'].map((p, i) => (
                <div key={i} className="text-xs text-text-muted opacity-50 blur-[3px] select-none">{p}</div>
              ))}
            </div>
          </div>
          <Link href="/pricing" className="flex-shrink-0 inline-flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-teal to-teal-dark text-white text-xs font-semibold rounded-lg hover:opacity-90 transition-opacity">
            Upgrade to Pro <ArrowUpRight size={12} />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-border-light">
          <div className="p-4">
            <p className="text-xs font-semibold text-text-muted uppercase tracking-wide mb-3">Top Importers (last 12 months)</p>
            {importers.length > 0 ? (
              <div className="space-y-2">
                {importers.slice(0, 5).map((c, i) => (
                  <div key={c.id} className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="text-xs text-text-muted w-4">{i + 1}.</span>
                      <Link href={`/company/${c.slug}`} className="text-sm text-text-primary hover:text-teal truncate font-medium transition-colors">
                        {c.canonical_name.length > 30 ? c.canonical_name.substring(0, 30) + '…' : c.canonical_name}
                      </Link>
                    </div>
                    <span className="text-xs text-text-muted flex-shrink-0 ml-2">{c.total_shipments} shipments</span>
                  </div>
                ))}
                <Link href={`/tools/shipment-search?hs_code=${hsCode}&direction=import`}
                  className="text-xs text-teal hover:underline block mt-2">
                  View all {importers.length}+ importers →
                </Link>
              </div>
            ) : (
              <p className="text-sm text-text-muted">No import data available yet</p>
            )}
          </div>
          <div className="p-4">
            <p className="text-xs font-semibold text-text-muted uppercase tracking-wide mb-3">Top Exporters (last 12 months)</p>
            {exporters.length > 0 ? (
              <div className="space-y-2">
                {exporters.slice(0, 5).map((c, i) => (
                  <div key={c.id} className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="text-xs text-text-muted w-4">{i + 1}.</span>
                      <Link href={`/company/${c.slug}`} className="text-sm text-text-primary hover:text-teal truncate font-medium transition-colors">
                        {c.canonical_name.length > 30 ? c.canonical_name.substring(0, 30) + '…' : c.canonical_name}
                      </Link>
                    </div>
                    <span className="text-xs text-text-muted flex-shrink-0 ml-2">{c.total_shipments} shipments</span>
                  </div>
                ))}
                <Link href={`/tools/shipment-search?hs_code=${hsCode}&direction=export`}
                  className="text-xs text-teal hover:underline block mt-2">
                  View all {exporters.length}+ exporters →
                </Link>
              </div>
            ) : (
              <p className="text-sm text-text-muted">No export data available yet</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function HSCodeClassifierPage() {
  return (
    <ToolPage
      toolId="hs-code"
      title="HS Code Classifier"
      description="Classify your products with accurate HS codes for Indian customs. Describe your product and get the correct tariff classification."
      icon={<Image src="/icons/3d/hs-code.png" alt="HS Code" width={44} height={44} className="object-contain" />}
      fields={[
        {
          name: 'product',
          label: 'Product Name',
          type: 'text',
          placeholder: 'e.g., Basmati Rice, Cotton Shirts, LED Panels, Steel Pipes',
          required: true,
        },
        {
          name: 'composition',
          label: 'Material / Composition',
          type: 'text',
          placeholder: 'e.g., 60% cotton 40% polyester, 100% silk, stainless steel grade 304',
        },
        {
          name: 'intended_use',
          label: 'Intended Use / End Application',
          type: 'text',
          placeholder: 'e.g., Garment manufacturing, Human consumption, Industrial machinery',
        },
        {
          name: 'form_state',
          label: 'Form / State / Processing',
          type: 'text',
          placeholder: 'e.g., Raw, Semi-finished, Polished, Milled, Frozen, Embroidered',
        },
      ]}
      examples={[
        'Cotton shirts 60% cotton 40% polyester',
        'Embroidered silk saree',
        'Basmati rice 1121 variety',
        'Stainless steel kitchen utensils',
      ]}
      resultFooter={({ result }) => <HSCodeCompaniesSection result={result} />}
    />
  );
}
