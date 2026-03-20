'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Calculator, FileText, BarChart3, ShieldCheck, Globe2,
  DollarSign, FileSearch, ArrowRight, CheckCircle2,
  XCircle, TrendingUp,
  Package, AlertTriangle, Sparkles, IndianRupee,
  Loader2, Check, X, Menu, Upload, Phone,
  Award, Zap, Lock, BarChart2, FileCheck, Star, MapPin,
  Scale, Truck, Box, BookOpen, CreditCard, Brain,
  Landmark, ClipboardCheck, Network, Cpu, ScrollText,
} from 'lucide-react';
import { LogoFull } from '@/components/Logo';
import ChatWidget from '@/components/ChatWidget';

/* ─────────── Helpers ─────────── */

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

/* ─────────── Shared UI ─────────── */

function DemoCard({
  icon: Icon,
  title,
  tag,
  tagColor = 'badge-saffron',
  toolPath,
  children,
  delay = 0,
}: {
  icon: React.ComponentType<{ size?: number; className?: string }>;
  title: string;
  tag: string;
  tagColor?: string;
  toolPath: string;
  children: React.ReactNode;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.6, delay, ease: [0.22, 0.61, 0.36, 1] }}
      className="glass-card rounded-2xl overflow-hidden"
    >
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/8 bg-white/[0.02]">
        <div className="flex items-center gap-3">
          <span className="w-9 h-9 rounded-lg bg-saffron/10 flex items-center justify-center">
            <Icon size={18} className="text-saffron" />
          </span>
          <h3 className="font-heading font-bold text-white-off text-base">{title}</h3>
        </div>
        <span className={`badge ${tagColor} text-[10px]`}>{tag}</span>
      </div>
      <div className="p-5">{children}</div>
      <div className="px-5 py-3 border-t border-white/8 bg-white/[0.02]">
        <Link
          href="/register"
          className="text-saffron text-sm font-medium hover:text-saffron-light transition-colors flex items-center gap-1 group"
        >
          Try Full Version
          <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>
    </motion.div>
  );
}

function LoadingDots() {
  return (
    <span className="inline-flex gap-1 items-center">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="w-1.5 h-1.5 bg-saffron rounded-full"
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.2 }}
        />
      ))}
    </span>
  );
}

function ProgressBar({ value, color = 'bg-saffron' }: { value: number; color?: string }) {
  return (
    <div className="h-2 rounded-full bg-white/5 overflow-hidden">
      <motion.div
        className={`h-full rounded-full ${color}`}
        initial={{ width: 0 }}
        whileInView={{ width: `${value}%` }}
        viewport={{ once: true }}
        transition={{ duration: 1, ease: 'easeOut' }}
      />
    </div>
  );
}

/* ═══════════════════════════════════════════════
   1. HS CODE CLASSIFIER (FREE)
   ═══════════════════════════════════════════════ */

function HSCodeDemo() {
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState<typeof hsResults | null>(null);

  const hsResults = [
    { code: '6109.10.00', desc: 'T-shirts, singlets and other vests — Of cotton', duty: '10%', igst: '5%', match: 98 },
    { code: '6109.90.00', desc: 'T-shirts, singlets and other vests — Of other textile materials', duty: '10%', igst: '5%', match: 82 },
    { code: '6105.10.00', desc: "Men's or boys' shirts of cotton, knitted", duty: '10%', igst: '5%', match: 71 },
  ];

  const handleSearch = useCallback(async () => {
    if (!query.trim()) return;
    setSearching(true);
    setResults(null);
    await sleep(1800);
    setResults(hsResults);
    setSearching(false);
  }, [query]);

  return (
    <DemoCard icon={Search} title="HS Code Classifier" tag="FREE" toolPath="/tools/hs-code">
      <div className="flex gap-2 mb-4">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          placeholder="Try: Cotton T-Shirt"
          className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white-off placeholder:text-gray-text/60 focus:outline-none focus:border-saffron/40 input-glow transition-all"
        />
        <button
          onClick={handleSearch}
          disabled={searching}
          className="px-4 py-2.5 bg-saffron hover:bg-saffron-light text-white rounded-xl text-sm font-medium transition-colors disabled:opacity-60 cursor-pointer"
        >
          {searching ? <Loader2 size={16} className="animate-spin" /> : 'Search'}
        </button>
      </div>

      <AnimatePresence mode="wait">
        {searching && (
          <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-center py-8">
            <Loader2 size={28} className="text-saffron animate-spin mx-auto mb-3" />
            <p className="text-gray-text text-sm">Searching ITC-HS database <LoadingDots /></p>
          </motion.div>
        )}
        {results && !searching && (
          <motion.div key="results" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-2.5">
            <p className="text-xs text-gray-text mb-2">Found {results.length} results for &quot;{query}&quot;</p>
            {results.map((r, i) => (
              <motion.div
                key={r.code}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.12 }}
                className="bg-white/[0.03] border border-white/8 rounded-xl p-3.5 hover:border-saffron/20 transition-colors"
              >
                <div className="flex items-start justify-between gap-2 mb-1.5">
                  <code className="text-saffron font-mono font-medium text-sm">{r.code}</code>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-green-light/10 text-green-light font-medium whitespace-nowrap">
                    {r.match}% match
                  </span>
                </div>
                <p className="text-white-off text-sm leading-relaxed">{r.desc}</p>
                <div className="flex gap-4 mt-2 text-xs text-gray-text">
                  <span>BCD: {r.duty}</span>
                  <span>IGST: {r.igst}</span>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
        {!searching && !results && (
          <motion.p key="hint" className="text-gray-text text-sm text-center py-6">
            Enter a product name or description to classify its HS code
          </motion.p>
        )}
      </AnimatePresence>
    </DemoCard>
  );
}

/* ═══════════════════════════════════════════════
   2. CUSTOMS DUTY CALCULATOR (FREE)
   ═══════════════════════════════════════════════ */

function DutyCalculatorDemo() {
  const [calculating, setCalculating] = useState(false);
  const [showResult, setShowResult] = useState(false);

  const calculate = async () => {
    setCalculating(true);
    setShowResult(false);
    await sleep(2200);
    setCalculating(false);
    setShowResult(true);
  };

  const breakdown = [
    { label: 'CIF Value (Cost + Insurance + Freight)', value: '₹8,55,000', sub: '$10,000 × ₹85.50' },
    { label: 'Basic Customs Duty (BCD) @ 10%', value: '₹85,500', color: 'text-saffron' },
    { label: 'Social Welfare Surcharge @ 10% on BCD', value: '₹8,550', color: 'text-blue-light' },
    { label: 'Assessable Value for IGST', value: '₹9,49,050', sub: 'CIF + BCD + SWS' },
    { label: 'IGST @ 12%', value: '₹1,13,886', color: 'text-green-light' },
  ];

  return (
    <DemoCard icon={Calculator} title="Customs Duty Calculator" tag="FREE" toolPath="/tools/duty-calculator">
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div>
          <label className="text-xs text-gray-text mb-1 block">HS Code</label>
          <input defaultValue="6109.10.00" readOnly className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white-off font-mono" />
        </div>
        <div>
          <label className="text-xs text-gray-text mb-1 block">Origin Country</label>
          <input defaultValue="USA" readOnly className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white-off" />
        </div>
        <div>
          <label className="text-xs text-gray-text mb-1 block">CIF Value (USD)</label>
          <input defaultValue="$10,000" readOnly className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white-off" />
        </div>
        <div>
          <label className="text-xs text-gray-text mb-1 block">Exchange Rate</label>
          <input defaultValue="₹85.50" readOnly className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white-off" />
        </div>
      </div>

      <button
        onClick={calculate}
        disabled={calculating}
        className="w-full py-2.5 bg-saffron hover:bg-saffron-light text-white rounded-xl text-sm font-medium transition-colors disabled:opacity-60 mb-4 cursor-pointer"
      >
        {calculating ? (
          <span className="flex items-center justify-center gap-2"><Loader2 size={16} className="animate-spin" /> Calculating duties…</span>
        ) : 'Calculate Import Duty'}
      </button>

      <AnimatePresence>
        {showResult && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="space-y-2">
            {breakdown.map((item, i) => (
              <motion.div key={item.label} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }}
                className="flex items-start justify-between py-2 border-b border-white/5 last:border-0">
                <div>
                  <p className="text-sm text-white-off">{item.label}</p>
                  {item.sub && <p className="text-xs text-gray-text mt-0.5">{item.sub}</p>}
                </div>
                <span className={`text-sm font-mono font-medium ${item.color || 'text-white-off'} whitespace-nowrap ml-4`}>{item.value}</span>
              </motion.div>
            ))}
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.5 }}
              className="mt-3 p-4 rounded-xl bg-saffron/10 border border-saffron/20">
              <div className="flex items-center justify-between">
                <span className="text-sm font-heading font-bold text-white-off">Total Landed Cost</span>
                <span className="text-xl font-heading font-bold text-saffron">₹10,62,936</span>
              </div>
              <p className="text-xs text-gray-text mt-1">Effective duty rate: 24.3% on CIF value</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </DemoCard>
  );
}

/* ═══════════════════════════════════════════════
   3. DOCUMENT CHECKER (FREE)
   ═══════════════════════════════════════════════ */

function DocumentCheckerDemo() {
  const [analyzing, setAnalyzing] = useState(false);
  const [analyzed, setAnalyzed] = useState(false);

  const results = [
    { field: 'Exporter Name', value: 'Textile Traders Pvt. Ltd.', status: 'valid' },
    { field: 'IEC Number', value: 'AABCT1234F', status: 'valid' },
    { field: 'Invoice Number', value: 'INV-2026-0392', status: 'valid' },
    { field: 'HS Code', value: '6109.10.00', status: 'valid' },
    { field: 'Country of Origin', value: 'Missing', status: 'error' },
    { field: 'FOB Value', value: 'USD 50,000.00', status: 'valid' },
    { field: 'Weight (Net/Gross)', value: '2,400 kg / 2,650 kg', status: 'valid' },
    { field: 'Bank Details', value: 'Partially visible — verify SWIFT code', status: 'warning' },
  ];

  const analyze = async () => {
    setAnalyzing(true);
    setAnalyzed(false);
    await sleep(2400);
    setAnalyzing(false);
    setAnalyzed(true);
  };

  return (
    <DemoCard icon={FileSearch} title="Document Checker" tag="FREE" toolPath="/tools/document-checker">
      {!analyzed && !analyzing && (
        <div onClick={analyze}
          className="border-2 border-dashed border-white/10 rounded-xl p-8 text-center hover:border-saffron/30 transition-colors cursor-pointer group mb-4">
          <Upload size={28} className="text-gray-text mx-auto mb-3 group-hover:text-saffron transition-colors" />
          <p className="text-sm text-white-off mb-1">Click to upload a trade document</p>
          <p className="text-xs text-gray-text">PDF, JPG, PNG — Max 10MB</p>
          <p className="text-[10px] text-saffron mt-3 opacity-0 group-hover:opacity-100 transition-opacity">Click to see demo analysis</p>
        </div>
      )}
      {analyzing && (
        <div className="text-center py-8">
          <Loader2 size={28} className="text-saffron animate-spin mx-auto mb-3" />
          <p className="text-sm text-white-off mb-1">Analyzing document…</p>
          <p className="text-xs text-gray-text">AI is extracting and validating fields</p>
        </div>
      )}
      <AnimatePresence>
        {analyzed && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="flex items-center gap-2 mb-3">
              <FileCheck size={14} className="text-saffron" />
              <span className="text-xs text-gray-text">Sample_Invoice_March2026.pdf — Analysis Complete</span>
            </div>
            <div className="space-y-1.5">
              {results.map((r, i) => (
                <motion.div key={r.field} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }}
                  className="flex items-center justify-between py-1.5 border-b border-white/5 last:border-0">
                  <span className="text-xs text-gray-text">{r.field}</span>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-medium ${r.status === 'error' ? 'text-red-400' : r.status === 'warning' ? 'text-gold' : 'text-white-off'}`}>{r.value}</span>
                    {r.status === 'valid' && <CheckCircle2 size={12} className="text-green-light" />}
                    {r.status === 'error' && <XCircle size={12} className="text-red-400" />}
                    {r.status === 'warning' && <AlertTriangle size={12} className="text-gold" />}
                  </div>
                </motion.div>
              ))}
            </div>
            <div className="mt-3 p-3 rounded-lg bg-red-400/5 border border-red-400/15 text-xs">
              <p className="text-red-400 font-medium mb-1">1 Issue Found</p>
              <p className="text-gray-text">Country of Origin is missing. This field is mandatory for customs clearance under Section 18 of the Customs Act.</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </DemoCard>
  );
}

/* ═══════════════════════════════════════════════
   4. LANDED COST CALCULATOR (FREE)
   ═══════════════════════════════════════════════ */

function LandedCostDemo() {
  const [calculated, setCalculated] = useState(false);
  const [loading, setLoading] = useState(false);

  const run = async () => {
    setLoading(true);
    setCalculated(false);
    await sleep(1800);
    setLoading(false);
    setCalculated(true);
  };

  const costs = [
    { label: 'Product Cost (FOB)', value: '₹42,75,000', pct: '68.2%' },
    { label: 'Freight (Sea — JNPT to Jebel Ali)', value: '₹1,85,000', pct: '3.0%' },
    { label: 'Marine Insurance (0.5%)', value: '₹21,375', pct: '0.3%' },
    { label: 'Customs Duty + IGST', value: '₹10,62,936', pct: '17.0%' },
    { label: 'CHA & Port Handling', value: '₹45,000', pct: '0.7%' },
    { label: 'Inland Transport (JNPT to warehouse)', value: '₹28,000', pct: '0.4%' },
    { label: 'Bank Charges (LC fees)', value: '₹64,125', pct: '1.0%' },
    { label: 'Miscellaneous', value: '₹15,000', pct: '0.2%' },
  ];

  return (
    <DemoCard icon={IndianRupee} title="Landed Cost Calculator" tag="FREE" toolPath="/tools/landed-cost" delay={0.1}>
      <div className="bg-white/[0.03] rounded-xl p-3 mb-4 border border-white/8">
        <p className="text-xs text-gray-text mb-1">Calculating for:</p>
        <p className="text-sm text-white-off font-medium">Cotton T-Shirts, 2,400 kg — USA to Mumbai</p>
      </div>

      <button onClick={run} disabled={loading}
        className="w-full py-2.5 bg-saffron hover:bg-saffron-light text-white rounded-xl text-sm font-medium transition-colors disabled:opacity-60 mb-4 cursor-pointer">
        {loading ? <span className="flex items-center justify-center gap-2"><Loader2 size={16} className="animate-spin" /> Calculating…</span> : 'Calculate Landed Cost'}
      </button>

      <AnimatePresence>
        {calculated && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-1.5">
            {costs.map((c, i) => (
              <motion.div key={c.label} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }}
                className="flex items-center justify-between py-1.5 border-b border-white/5 last:border-0 text-xs">
                <span className="text-gray-text">{c.label}</span>
                <div className="flex items-center gap-2">
                  <span className="text-white-off font-mono font-medium">{c.value}</span>
                  <span className="text-gray-text text-[10px] w-10 text-right">{c.pct}</span>
                </div>
              </motion.div>
            ))}
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.5 }}
              className="mt-3 p-4 rounded-xl bg-saffron/10 border border-saffron/20">
              <div className="flex items-center justify-between">
                <span className="text-sm font-heading font-bold text-white-off">Total Landed Cost</span>
                <span className="text-xl font-heading font-bold text-saffron">₹55,96,436</span>
              </div>
              <p className="text-xs text-gray-text mt-1">Per unit cost: ₹2,332/kg | Markup over FOB: 30.9%</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </DemoCard>
  );
}

/* ═══════════════════════════════════════════════
   5. SANCTIONS CHECKER (FREE)
   ═══════════════════════════════════════════════ */

function SanctionsCheckerDemo() {
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState(false);

  const run = async () => {
    setChecking(true);
    setResult(false);
    await sleep(2000);
    setChecking(false);
    setResult(true);
  };

  const lists = [
    { name: 'OFAC SDN List (US)', status: 'clear', detail: 'No matches found' },
    { name: 'EU Consolidated Sanctions', status: 'clear', detail: 'No matches found' },
    { name: 'UN Security Council', status: 'clear', detail: 'No matches found' },
    { name: 'India MEA Restricted List', status: 'clear', detail: 'No matches found' },
    { name: 'DGFT Denied Entity List', status: 'clear', detail: 'No matches found' },
    { name: 'World Bank Debarment', status: 'warn', detail: 'Potential partial match — manual review recommended' },
  ];

  return (
    <DemoCard icon={ShieldCheck} title="Sanctions Checker" tag="FREE" toolPath="/tools/sanctions-checker" delay={0.2}>
      <div className="bg-white/[0.03] rounded-xl p-3 mb-4 border border-white/8">
        <p className="text-xs text-gray-text mb-1">Screening entity:</p>
        <p className="text-sm text-white-off font-medium">Al Fahim Trading LLC — Dubai, UAE</p>
      </div>

      <button onClick={run} disabled={checking}
        className="w-full py-2.5 bg-saffron hover:bg-saffron-light text-white rounded-xl text-sm font-medium transition-colors disabled:opacity-60 mb-4 cursor-pointer">
        {checking ? <span className="flex items-center justify-center gap-2"><Loader2 size={16} className="animate-spin" /> Screening 6 databases…</span> : 'Run Sanctions Screening'}
      </button>

      <AnimatePresence>
        {result && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-1.5">
            {lists.map((l, i) => (
              <motion.div key={l.name} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.07 }}
                className="flex items-start gap-2.5 py-2 border-b border-white/5 last:border-0">
                {l.status === 'clear' ? <CheckCircle2 size={16} className="text-green-light mt-0.5 flex-shrink-0" /> : <AlertTriangle size={16} className="text-gold mt-0.5 flex-shrink-0" />}
                <div>
                  <p className="text-sm text-white-off">{l.name}</p>
                  <p className="text-xs text-gray-text mt-0.5">{l.detail}</p>
                </div>
              </motion.div>
            ))}
            <div className="mt-2 p-3 rounded-lg bg-green-light/5 border border-green-light/15 text-xs flex items-center gap-2">
              <CheckCircle2 size={14} className="text-green-light flex-shrink-0" />
              <span className="text-green-light font-medium">LOW RISK — 5/6 databases clear, 1 requires review</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </DemoCard>
  );
}

/* ═══════════════════════════════════════════════
   6. FREIGHT RATE PREDICTOR (FREE)
   ═══════════════════════════════════════════════ */

function FreightPredictorDemo() {
  const routes = [
    { from: 'JNPT, Mumbai', to: 'Jebel Ali, Dubai', fcl20: '$850', fcl40: '$1,450', transit: '5-7 days', trend: 'up' },
    { from: 'JNPT, Mumbai', to: 'Rotterdam, NL', fcl20: '$1,680', fcl40: '$2,950', transit: '18-22 days', trend: 'down' },
    { from: 'Chennai Port', to: 'Singapore', fcl20: '$620', fcl40: '$1,080', transit: '8-10 days', trend: 'stable' },
  ];

  return (
    <DemoCard icon={Truck} title="Freight Rate Predictor" tag="FREE" toolPath="/tools/freight-predictor">
      <div className="mb-3 flex items-center gap-2 text-xs text-gray-text">
        <span>Predicted rates for <span className="text-white-off font-medium">March 2026</span></span>
      </div>
      <div className="space-y-2.5">
        {routes.map((r, i) => (
          <motion.div key={r.from + r.to} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
            className="bg-white/[0.03] rounded-xl p-3.5 border border-white/8">
            <div className="flex items-center justify-between mb-2">
              <div className="text-xs">
                <span className="text-white-off font-medium">{r.from}</span>
                <span className="text-gray-text mx-2">→</span>
                <span className="text-white-off font-medium">{r.to}</span>
              </div>
              <span className="text-[10px] text-gray-text">{r.transit}</span>
            </div>
            <div className="flex gap-4 text-xs">
              <span className="text-gray-text">20ft: <span className="text-saffron font-mono font-medium">{r.fcl20}</span></span>
              <span className="text-gray-text">40ft: <span className="text-saffron font-mono font-medium">{r.fcl40}</span></span>
              <span className={`ml-auto ${r.trend === 'up' ? 'text-red-400' : r.trend === 'down' ? 'text-green-light' : 'text-gray-text'}`}>
                {r.trend === 'up' ? '↑ Rising' : r.trend === 'down' ? '↓ Falling' : '→ Stable'}
              </span>
            </div>
          </motion.div>
        ))}
      </div>
    </DemoCard>
  );
}

/* ═══════════════════════════════════════════════
   7. PACKAGING COMPLIANCE (FREE)
   ═══════════════════════════════════════════════ */

function PackagingComplianceDemo() {
  return (
    <DemoCard icon={Box} title="Packaging Compliance" tag="FREE" toolPath="/tools/packaging-compliance" delay={0.1}>
      <div className="bg-white/[0.03] rounded-xl p-3 mb-4 border border-white/8">
        <p className="text-xs text-gray-text mb-1">Export destination:</p>
        <p className="text-sm text-white-off font-medium">Cotton T-Shirts → European Union (Germany)</p>
      </div>

      {[
        { rule: 'ISPM-15 Wood Packaging', status: 'pass', note: 'Heat-treated pallets required for EU entry' },
        { rule: 'EU Packaging Directive 94/62/EC', status: 'pass', note: 'Recyclable materials used — compliant' },
        { rule: 'CE Marking Requirements', status: 'na', note: 'Not applicable for textile garments' },
        { rule: 'Labelling (EU Regulation 1007/2011)', status: 'warn', note: 'Fibre composition label must be in destination language (German)' },
        { rule: 'REACH Compliance', status: 'pass', note: 'No restricted chemicals detected in textile report' },
        { rule: 'Plastic Packaging Levy', status: 'warn', note: 'Polybags must contain ≥30% recycled content or face €0.80/kg levy' },
      ].map((item, i) => (
        <motion.div key={item.rule} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.07 }}
          className="flex items-start gap-2.5 py-2 border-b border-white/5 last:border-0">
          {item.status === 'pass' && <CheckCircle2 size={16} className="text-green-light mt-0.5 flex-shrink-0" />}
          {item.status === 'warn' && <AlertTriangle size={16} className="text-gold mt-0.5 flex-shrink-0" />}
          {item.status === 'na' && <span className="text-[10px] text-gray-text mt-1 flex-shrink-0 w-4 text-center">N/A</span>}
          <div>
            <p className="text-sm text-white-off">{item.rule}</p>
            <p className="text-xs text-gray-text mt-0.5">{item.note}</p>
          </div>
        </motion.div>
      ))}
    </DemoCard>
  );
}

/* ═══════════════════════════════════════════════
   8. TRADE INTELLIGENCE DASHBOARD (FREE)
   ═══════════════════════════════════════════════ */

function TradeIntelDemo() {
  const months = ['Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb'];
  const importData = [65, 72, 58, 80, 75, 88];
  const exportData = [48, 55, 62, 70, 68, 78];
  const maxVal = 100;

  return (
    <DemoCard icon={BarChart3} title="Trade Intelligence" tag="FREE" toolPath="/tools/trade-intelligence" delay={0.2}>
      <div className="mb-4">
        <div className="flex items-center justify-between mb-1">
          <p className="text-sm font-medium text-white-off">Cotton Textiles — India Trade Volume</p>
          <span className="text-xs text-gray-text">Last 6 months</span>
        </div>
        <div className="flex gap-3 text-xs mb-3">
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-saffron" /> Imports (₹Cr)</span>
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-blue-light" /> Exports (₹Cr)</span>
        </div>
      </div>

      <div className="flex items-end gap-2 h-36 mb-3">
        {months.map((m, i) => (
          <div key={m} className="flex-1 flex flex-col items-center gap-1">
            <div className="w-full flex gap-0.5 items-end h-28">
              <motion.div className="flex-1 bg-saffron/80 rounded-t-sm" initial={{ height: 0 }} whileInView={{ height: `${(importData[i] / maxVal) * 100}%` }}
                viewport={{ once: true }} transition={{ duration: 0.8, delay: i * 0.08 }} />
              <motion.div className="flex-1 bg-blue-light/80 rounded-t-sm" initial={{ height: 0 }} whileInView={{ height: `${(exportData[i] / maxVal) * 100}%` }}
                viewport={{ once: true }} transition={{ duration: 0.8, delay: i * 0.08 + 0.05 }} />
            </div>
            <span className="text-[10px] text-gray-text">{m}</span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-2">
        {[
          { label: 'Trade Volume', value: '₹438 Cr', icon: TrendingUp, change: '+12.4%', positive: true },
          { label: 'Top Partner', value: 'Bangladesh', icon: Globe2, change: '31% share', positive: true },
          { label: 'Avg Unit Price', value: '₹285/kg', icon: IndianRupee, change: '-2.1%', positive: false },
        ].map((s) => (
          <div key={s.label} className="bg-white/[0.03] rounded-lg p-2.5 text-center">
            <s.icon size={14} className="text-saffron mx-auto mb-1" />
            <p className="text-xs font-bold text-white-off">{s.value}</p>
            <p className="text-[10px] text-gray-text">{s.label}</p>
            <span className={`text-[10px] ${s.positive ? 'text-green-light' : 'text-red-400'}`}>{s.change}</span>
          </div>
        ))}
      </div>
    </DemoCard>
  );
}

/* ═══════════════════════════════════════════════
   9. COMPLIANCE CHECKER (combines multiple checks)
   — Reusing this as the Compliance Dashboard preview
   ═══════════════════════════════════════════════ */

function ComplianceDemo() {
  const [checking, setChecking] = useState(false);
  const [results, setResults] = useState<typeof checks | null>(null);

  const checks = [
    { name: 'IEC Registration Valid', status: 'pass', detail: 'IEC AABCT1234F — Active till 2028' },
    { name: 'DGFT License Required', status: 'pass', detail: 'No license required for HS 6109.10' },
    { name: 'BIS Certification', status: 'warn', detail: 'May require IS 15370:2018 for cotton textiles' },
    { name: 'FSSAI Compliance', status: 'pass', detail: 'Not applicable — non-food item' },
    { name: 'Customs Valuation', status: 'pass', detail: 'Transaction value method applicable' },
    { name: 'Anti-Dumping Duty', status: 'warn', detail: 'Check Notification No. 14/2025-Customs (ADD)' },
    { name: 'Country Sanctions', status: 'pass', detail: 'USA — No trade restrictions' },
    { name: 'Labelling Requirements', status: 'fail', detail: 'Missing: Care labels, Country of origin, Fibre composition' },
  ];

  const run = async () => {
    setChecking(true);
    setResults(null);
    await sleep(2000);
    setResults(checks);
    setChecking(false);
  };

  return (
    <DemoCard icon={ClipboardCheck} title="Compliance Dashboard" tag="PRO" tagColor="badge-purple" toolPath="/tools/compliance-dashboard">
      <div className="bg-white/[0.03] rounded-xl p-3 mb-4 border border-white/8">
        <p className="text-xs text-gray-text mb-1">Checking compliance for:</p>
        <p className="text-sm text-white-off font-medium">Cotton T-Shirts (HS 6109.10) — Import from USA to India</p>
      </div>

      <button onClick={run} disabled={checking}
        className="w-full py-2.5 bg-saffron hover:bg-saffron-light text-white rounded-xl text-sm font-medium transition-colors disabled:opacity-60 mb-4 cursor-pointer">
        {checking ? <span className="flex items-center justify-center gap-2"><Loader2 size={16} className="animate-spin" /> Running 8 compliance checks…</span> : 'Run Compliance Check'}
      </button>

      <AnimatePresence>
        {results && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-1.5">
            {results.map((c, i) => (
              <motion.div key={c.name} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.07 }}
                className="flex items-start gap-2.5 py-2 border-b border-white/5 last:border-0">
                {c.status === 'pass' && <CheckCircle2 size={16} className="text-green-light mt-0.5 flex-shrink-0" />}
                {c.status === 'warn' && <AlertTriangle size={16} className="text-gold mt-0.5 flex-shrink-0" />}
                {c.status === 'fail' && <XCircle size={16} className="text-red-400 mt-0.5 flex-shrink-0" />}
                <div>
                  <p className="text-sm text-white-off">{c.name}</p>
                  <p className="text-xs text-gray-text mt-0.5">{c.detail}</p>
                </div>
              </motion.div>
            ))}
            <div className="flex gap-3 mt-3 text-xs">
              <span className="flex items-center gap-1 text-green-light"><CheckCircle2 size={12} /> 5 Passed</span>
              <span className="flex items-center gap-1 text-gold"><AlertTriangle size={12} /> 2 Warnings</span>
              <span className="flex items-center gap-1 text-red-400"><XCircle size={12} /> 1 Action Required</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </DemoCard>
  );
}

/* ═══════════════════════════════════════════════
   10. FTA BENEFIT FINDER (STARTER)
   ═══════════════════════════════════════════════ */

function FTADemo() {
  return (
    <DemoCard icon={Globe2} title="FTA / PTA Benefit Finder" tag="STARTER" tagColor="badge-blue" toolPath="/tools/fta-finder" delay={0.1}>
      <div className="mb-4 p-3 rounded-xl bg-green-light/5 border border-green-light/15">
        <div className="flex items-center gap-2 mb-2">
          <Award size={16} className="text-green-light" />
          <span className="text-sm font-heading font-bold text-green-light">India-UAE CEPA Active</span>
        </div>
        <p className="text-xs text-gray-text">Comprehensive Economic Partnership Agreement — Effective 01 May 2022</p>
      </div>

      <p className="text-xs text-gray-text mb-3 font-medium uppercase tracking-wide">Duty Comparison — HS 6109.10</p>

      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="bg-white/[0.03] rounded-xl p-3 border border-white/8 text-center">
          <p className="text-[10px] text-gray-text uppercase tracking-wide mb-1">Without FTA</p>
          <p className="text-2xl font-heading font-bold text-red-400">10%</p>
          <p className="text-xs text-gray-text mt-1">Standard BCD Rate</p>
          <p className="text-xs text-gray-text">Duty: ₹85,500</p>
        </div>
        <div className="bg-green-light/5 rounded-xl p-3 border border-green-light/20 text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 bg-green-light text-navy text-[8px] font-bold px-2 py-0.5 rounded-bl-lg">SAVE</div>
          <p className="text-[10px] text-gray-text uppercase tracking-wide mb-1">With FTA</p>
          <p className="text-2xl font-heading font-bold text-green-light">0%</p>
          <p className="text-xs text-gray-text mt-1">CEPA Preferential Rate</p>
          <p className="text-xs text-green-light font-medium">You save: ₹85,500</p>
        </div>
      </div>

      <div className="bg-white/[0.03] rounded-lg p-3 space-y-2 text-xs">
        <p className="text-gray-text font-medium">Requirements for FTA benefit:</p>
        {['Certificate of Origin (Form CEPA)', 'Minimum 35% value addition in UAE', 'Direct consignment rule compliance'].map((r, i) => (
          <div key={i} className="flex items-center gap-2">
            <Check size={12} className="text-green-light flex-shrink-0" />
            <span className="text-white-off">{r}</span>
          </div>
        ))}
      </div>
    </DemoCard>
  );
}

/* ═══════════════════════════════════════════════
   11. BUYER / SUPPLIER FINDER (STARTER)
   ═══════════════════════════════════════════════ */

function BuyerFinderDemo() {
  const buyers = [
    { name: 'Al Fahim Trading LLC', location: 'Dubai, UAE', type: 'Buyer', volume: '$2.4M/year', rating: 4.8, verified: true },
    { name: 'Vardhman Textiles Ltd.', location: 'Ludhiana, Punjab', type: 'Supplier', volume: '₹18 Cr/year', rating: 4.6, verified: true },
    { name: 'TextilePro GmbH', location: 'Hamburg, Germany', type: 'Buyer', volume: '€1.8M/year', rating: 4.5, verified: true },
    { name: 'Arvind Limited', location: 'Ahmedabad, Gujarat', type: 'Supplier', volume: '₹45 Cr/year', rating: 4.7, verified: false },
  ];

  return (
    <DemoCard icon={Network} title="Buyer/Supplier Finder" tag="STARTER" tagColor="badge-blue" toolPath="/tools/buyer-finder" delay={0.2}>
      <div className="mb-3 flex items-center gap-2 text-xs text-gray-text">
        <Search size={12} />
        <span>Results for: <span className="text-white-off font-medium">Cotton Textiles — Buyers & Suppliers</span></span>
      </div>
      <div className="space-y-2.5">
        {buyers.map((b, i) => (
          <motion.div key={b.name} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
            className="bg-white/[0.03] rounded-xl p-3.5 border border-white/8 hover:border-saffron/20 transition-colors">
            <div className="flex items-start justify-between mb-1.5">
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium text-white-off">{b.name}</p>
                  {b.verified && <span className="text-[9px] px-1.5 py-0.5 bg-blue-light/10 text-blue-light rounded-full flex items-center gap-0.5"><Check size={8} /> Verified</span>}
                </div>
                <p className="text-xs text-gray-text flex items-center gap-1 mt-0.5"><MapPin size={10} /> {b.location}</p>
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${b.type === 'Buyer' ? 'bg-saffron/10 text-saffron' : 'bg-blue-light/10 text-blue-light'}`}>{b.type}</span>
            </div>
            <div className="flex items-center justify-between text-xs text-gray-text">
              <span>Volume: <span className="text-white-off font-medium">{b.volume}</span></span>
              <div className="flex items-center gap-1">
                <Star size={10} className="text-gold fill-gold" />
                <span className="text-white-off">{b.rating}</span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </DemoCard>
  );
}

/* ═══════════════════════════════════════════════
   12. TRADE DOCUMENT GENERATOR (STARTER)
   ═══════════════════════════════════════════════ */

function DocGeneratorDemo() {
  const [generating, setGenerating] = useState(false);
  const [generated, setGenerated] = useState(false);

  const generate = async () => {
    setGenerating(true);
    setGenerated(false);
    await sleep(2500);
    setGenerating(false);
    setGenerated(true);
  };

  const fields = [
    { label: 'Shipping Bill No.', value: 'SB/2026/MUM/0038741' },
    { label: 'IEC Number', value: 'AABCT1234F' },
    { label: 'Exporter', value: 'Textile Traders Pvt. Ltd.' },
    { label: 'Consignee', value: 'Al Fahim Trading LLC, Dubai' },
    { label: 'Port of Loading', value: 'Nhava Sheva (INNSA)' },
    { label: 'Port of Discharge', value: 'Jebel Ali (AEJEA)' },
    { label: 'Description', value: '100% Cotton T-Shirts, HS 6109.10' },
    { label: 'FOB Value', value: '₹42,75,000 (USD 50,000)' },
    { label: 'Drawback Claim', value: '₹1,71,000 (4% of FOB)' },
  ];

  return (
    <DemoCard icon={FileText} title="Document Generator" tag="STARTER" tagColor="badge-blue" toolPath="/tools/document-generator">
      <div className="mb-4 flex gap-2 flex-wrap">
        {['Shipping Bill', 'Commercial Invoice', 'Packing List'].map((doc) => (
          <span key={doc} className="text-xs px-3 py-1.5 rounded-full bg-blue-light/10 text-blue-light border border-blue-light/20">{doc}</span>
        ))}
      </div>

      <button onClick={generate} disabled={generating}
        className="w-full py-2.5 bg-saffron hover:bg-saffron-light text-white rounded-xl text-sm font-medium transition-colors disabled:opacity-60 mb-4 cursor-pointer">
        {generating ? <span className="flex items-center justify-center gap-2"><Loader2 size={16} className="animate-spin" /> Generating documents…</span> : 'Generate Sample Documents'}
      </button>

      <AnimatePresence>
        {generated && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white/[0.03] rounded-xl border border-white/10 overflow-hidden">
            <div className="px-4 py-3 bg-white/[0.04] border-b border-white/8 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileCheck size={14} className="text-saffron" />
                <span className="text-xs font-heading font-bold text-white-off">SHIPPING BILL PREVIEW</span>
              </div>
              <span className="text-[10px] px-2 py-0.5 bg-green-light/10 text-green-light rounded-full">Generated</span>
            </div>
            <div className="p-3 space-y-1.5">
              {fields.map((f, i) => (
                <motion.div key={f.label} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.06 }}
                  className="flex justify-between text-xs py-1 border-b border-white/5 last:border-0">
                  <span className="text-gray-text">{f.label}</span>
                  <span className="text-white-off font-medium text-right ml-2">{f.value}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </DemoCard>
  );
}

/* ═══════════════════════════════════════════════
   13. TRADE FINANCE ASSISTANT (STARTER)
   ═══════════════════════════════════════════════ */

function TradeFinanceDemo() {
  return (
    <DemoCard icon={CreditCard} title="Trade Finance Assistant" tag="STARTER" tagColor="badge-blue" toolPath="/tools/trade-finance" delay={0.1}>
      <div className="bg-white/[0.03] rounded-xl p-3 mb-4 border border-white/8">
        <p className="text-xs text-gray-text mb-1">Recommended payment terms for:</p>
        <p className="text-sm text-white-off font-medium">New buyer in UAE — $50,000 shipment</p>
      </div>

      <div className="space-y-2.5 mb-4">
        {[
          { method: 'Irrevocable Letter of Credit', risk: 'Low', cost: '1.5-2.5% of LC value', recommended: true, detail: 'Best for first-time buyers — bank-guaranteed payment' },
          { method: 'Documents Against Payment (D/P)', risk: 'Medium', cost: '0.5-1% bank charges', recommended: false, detail: 'Goods released only after buyer pays — moderate protection' },
          { method: 'Open Account (Net 60)', risk: 'High', cost: 'Minimal fees', recommended: false, detail: 'Not recommended for new buyers — no payment guarantee' },
        ].map((m, i) => (
          <motion.div key={m.method} initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
            className={`rounded-xl p-3.5 border ${m.recommended ? 'bg-green-light/5 border-green-light/20' : 'bg-white/[0.03] border-white/8'}`}>
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm font-medium text-white-off">{m.method}</span>
              {m.recommended && <span className="text-[9px] px-2 py-0.5 bg-green-light/10 text-green-light rounded-full font-medium">RECOMMENDED</span>}
            </div>
            <p className="text-xs text-gray-text mb-1.5">{m.detail}</p>
            <div className="flex gap-4 text-[10px] text-gray-text">
              <span>Risk: <span className={m.risk === 'Low' ? 'text-green-light' : m.risk === 'Medium' ? 'text-gold' : 'text-red-400'}>{m.risk}</span></span>
              <span>Cost: {m.cost}</span>
            </div>
          </motion.div>
        ))}
      </div>
    </DemoCard>
  );
}

/* ═══════════════════════════════════════════════
   14. CUSTOMS DECLARATION ASSISTANT (STARTER)
   ═══════════════════════════════════════════════ */

function CustomsAssistantDemo() {
  return (
    <DemoCard icon={ScrollText} title="Customs Declaration Assistant" tag="STARTER" tagColor="badge-blue" toolPath="/tools/customs-assistant" delay={0.2}>
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-white-off">Declaration Readiness Score</span>
          <span className="text-lg font-heading font-bold text-saffron">78%</span>
        </div>
        <ProgressBar value={78} />
      </div>

      <div className="space-y-2">
        {[
          { step: 'HS Code Classification', status: 'done', detail: '6109.10.00 — Verified' },
          { step: 'Document Preparation', status: 'done', detail: 'Invoice, Packing List, B/L ready' },
          { step: 'Duty & Tax Calculation', status: 'done', detail: 'BCD 10% + IGST 12% computed' },
          { step: 'Regulatory Clearances', status: 'pending', detail: 'BIS certificate pending upload' },
          { step: 'Customs Filing (ICEGATE)', status: 'locked', detail: 'Complete above steps first' },
        ].map((s, i) => (
          <motion.div key={s.step} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}
            className="flex items-start gap-3 py-2 border-b border-white/5 last:border-0">
            {s.status === 'done' && <CheckCircle2 size={16} className="text-green-light mt-0.5 flex-shrink-0" />}
            {s.status === 'pending' && <AlertTriangle size={16} className="text-gold mt-0.5 flex-shrink-0" />}
            {s.status === 'locked' && <Lock size={16} className="text-gray-text/40 mt-0.5 flex-shrink-0" />}
            <div>
              <p className={`text-sm ${s.status === 'locked' ? 'text-gray-text/50' : 'text-white-off'}`}>{s.step}</p>
              <p className="text-xs text-gray-text mt-0.5">{s.detail}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </DemoCard>
  );
}

/* ═══════════════════════════════════════════════
   15. SMART DOC PROCESSOR (PRO)
   ═══════════════════════════════════════════════ */

function SmartDocDemo() {
  return (
    <DemoCard icon={Cpu} title="Smart Document Processor" tag="PRO" tagColor="badge-purple" toolPath="/tools/smart-doc-processor">
      <div className="bg-white/[0.03] rounded-xl p-3 mb-4 border border-white/8">
        <div className="flex items-center gap-2 mb-2">
          <Brain size={14} className="text-saffron" />
          <span className="text-xs text-gray-text">AI-powered extraction from 3 uploaded documents</span>
        </div>
      </div>

      <div className="space-y-3">
        {[
          { doc: 'Commercial Invoice #INV-0392', fields: 12, confidence: 97, issues: 0 },
          { doc: 'Bill of Lading #MSCU7294610', fields: 18, confidence: 94, issues: 1 },
          { doc: 'Packing List #PL-0392', fields: 8, confidence: 99, issues: 0 },
        ].map((d, i) => (
          <motion.div key={d.doc} initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
            className="bg-white/[0.03] rounded-lg p-3 border border-white/8">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-white-off font-medium">{d.doc}</span>
              <span className={`text-[10px] px-2 py-0.5 rounded-full ${d.issues === 0 ? 'bg-green-light/10 text-green-light' : 'bg-gold/10 text-gold'}`}>
                {d.issues === 0 ? 'All Clear' : `${d.issues} Issue`}
              </span>
            </div>
            <div className="flex gap-4 text-[10px] text-gray-text">
              <span>{d.fields} fields extracted</span>
              <span>Confidence: <span className="text-green-light">{d.confidence}%</span></span>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="mt-4 p-3 rounded-lg bg-saffron/5 border border-saffron/15 text-xs">
        <p className="text-saffron font-medium mb-1">Cross-Validation Result</p>
        <p className="text-gray-text">Invoice value matches B/L declared value. Packing list weight within 2% of B/L weight. 1 discrepancy: consignee name spelling differs between Invoice and B/L.</p>
      </div>
    </DemoCard>
  );
}

/* ═══════════════════════════════════════════════
   16. ICEGATE & DGFT HUB (PRO)
   ═══════════════════════════════════════════════ */

function ICEGATEDemo() {
  return (
    <DemoCard icon={Landmark} title="ICEGATE & DGFT Hub" tag="PRO" tagColor="badge-purple" toolPath="/tools/icegate-dgft" delay={0.1}>
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="bg-white/[0.03] rounded-xl p-3 border border-white/8 text-center">
          <p className="text-[10px] text-gray-text uppercase tracking-wide mb-1">IEC Status</p>
          <p className="text-sm font-bold text-green-light">Active</p>
          <p className="text-[10px] text-gray-text mt-0.5">AABCT1234F</p>
        </div>
        <div className="bg-white/[0.03] rounded-xl p-3 border border-white/8 text-center">
          <p className="text-[10px] text-gray-text uppercase tracking-wide mb-1">Duty Drawback</p>
          <p className="text-sm font-bold text-saffron">₹3.2L</p>
          <p className="text-[10px] text-gray-text mt-0.5">Pending claims</p>
        </div>
      </div>

      <p className="text-xs text-gray-text font-medium mb-2">Recent Shipping Bills</p>
      <div className="space-y-1.5">
        {[
          { sb: 'SB/2026/MUM/0038741', date: '15 Mar 2026', value: '₹42.7L', status: 'LEO Granted' },
          { sb: 'SB/2026/MUM/0037892', date: '08 Mar 2026', value: '₹28.3L', status: 'Exported' },
          { sb: 'SB/2026/MUM/0036541', date: '22 Feb 2026', value: '₹55.1L', status: 'Drawback Credited' },
        ].map((s, i) => (
          <motion.div key={s.sb} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}
            className="flex items-center justify-between py-2 border-b border-white/5 last:border-0 text-xs">
            <div>
              <code className="text-white-off font-mono text-[11px]">{s.sb}</code>
              <p className="text-gray-text mt-0.5">{s.date}</p>
            </div>
            <div className="text-right">
              <p className="text-white-off font-medium">{s.value}</p>
              <p className={`text-[10px] ${s.status.includes('Grant') ? 'text-blue-light' : s.status.includes('Credit') ? 'text-green-light' : 'text-gray-text'}`}>{s.status}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </DemoCard>
  );
}

/* ═══════════════════════════════════════════════
   17. SUPPLY CHAIN OPTIMIZER (PRO)
   ═══════════════════════════════════════════════ */

function SupplyChainDemo() {
  return (
    <DemoCard icon={Network} title="Supply Chain Optimizer" tag="PRO" tagColor="badge-purple" toolPath="/tools/supply-chain" delay={0.2}>
      <p className="text-xs text-gray-text mb-3">Route comparison: Mumbai → Dubai</p>
      <div className="space-y-2.5">
        {[
          { route: 'JNPT → Jebel Ali (Direct)', line: 'MSC', cost: '$1,450', transit: '5 days', reliability: 94, recommended: true },
          { route: 'JNPT → Jebel Ali (via Mundra)', line: 'Maersk', cost: '$1,280', transit: '8 days', reliability: 91, recommended: false },
          { route: 'Mumbai Port → Jebel Ali', line: 'Hapag-Lloyd', cost: '$1,520', transit: '6 days', reliability: 88, recommended: false },
        ].map((r, i) => (
          <motion.div key={r.route} initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
            className={`rounded-xl p-3 border ${r.recommended ? 'bg-green-light/5 border-green-light/20' : 'bg-white/[0.03] border-white/8'}`}>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-sm text-white-off font-medium">{r.route}</span>
              {r.recommended && <span className="text-[9px] px-2 py-0.5 bg-green-light/10 text-green-light rounded-full font-medium">BEST</span>}
            </div>
            <div className="flex gap-4 text-[10px] text-gray-text">
              <span>Line: {r.line}</span>
              <span>Cost: <span className="text-saffron font-medium">{r.cost}</span></span>
              <span>Transit: {r.transit}</span>
              <span>Reliability: <span className={r.reliability >= 93 ? 'text-green-light' : 'text-gold'}>{r.reliability}%</span></span>
            </div>
          </motion.div>
        ))}
      </div>
    </DemoCard>
  );
}

/* ═══════════════════════════════════════════════
   PRICING SECTION
   ═══════════════════════════════════════════════ */

function PricingSection() {
  const plans = [
    { name: 'Free', price: '₹0', period: 'forever', desc: 'Perfect for exploring', features: ['8 AI tools (query-limited)', '10 queries per 15 days', '10 TradeGuide AI chats', 'PDF exports'], cta: 'Start Free', popular: false },
    { name: 'Starter', price: '₹999', period: '/month', desc: 'For growing traders', features: ['Unlimited queries on 8 tools', 'Buyer/Supplier Finder', 'Document Generator', '50 TradeGuide chats/month', 'Email support'], cta: 'Start Trial', popular: false },
    { name: 'Pro', price: '₹2,999', period: '/month', desc: 'For serious exporters', features: ['All 18 tools unlocked', 'Unlimited TradeGuide', 'Trade Intel Pro', 'Compliance Dashboard', 'Priority support', 'API access'], cta: 'Start Trial', popular: true },
    { name: 'Enterprise', price: 'Custom', period: '', desc: 'For large operations', features: ['White-label reports', 'Dedicated account manager', 'Custom integrations', 'SLA guarantee', 'On-premise option'], cta: 'Contact Us', popular: false },
  ];

  return (
    <section className="py-20 px-6">
      <div className="max-w-6xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
          <span className="badge badge-saffron mb-4 inline-block">PRICING</span>
          <h2 className="font-heading text-3xl md:text-4xl font-bold text-white-off mb-3">Simple, Transparent Pricing</h2>
          <p className="text-gray-text max-w-xl mx-auto">Start free. Upgrade when you&apos;re ready. No hidden fees. Cancel anytime.</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {plans.map((plan, i) => (
            <motion.div key={plan.name} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
              className={`rounded-2xl p-5 border ${plan.popular ? 'bg-saffron/10 border-saffron/30 shadow-lg shadow-saffron/10 relative' : 'glass-card'}`}>
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="text-[10px] font-bold bg-saffron text-white px-3 py-1 rounded-full uppercase tracking-wider">Most Popular</span>
                </div>
              )}
              <h3 className="font-heading font-bold text-white-off text-lg">{plan.name}</h3>
              <div className="flex items-baseline gap-1 mt-2 mb-1">
                <span className={`text-3xl font-heading font-bold ${plan.popular ? 'text-saffron' : 'text-white-off'}`}>{plan.price}</span>
                {plan.period && <span className="text-gray-text text-sm">{plan.period}</span>}
              </div>
              <p className="text-xs text-gray-text mb-4">{plan.desc}</p>
              <ul className="space-y-2 mb-5">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm text-white-off">
                    <CheckCircle2 size={14} className={`mt-0.5 flex-shrink-0 ${plan.popular ? 'text-saffron' : 'text-green-light'}`} />
                    {f}
                  </li>
                ))}
              </ul>
              <Link href="/register" className={`block text-center py-2.5 rounded-xl text-sm font-medium transition-colors ${plan.popular ? 'bg-saffron hover:bg-saffron-light text-white btn-glow' : 'bg-white/5 hover:bg-white/10 text-white-off border border-white/10'}`}>
                {plan.cta}
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════
   TESTIMONIALS
   ═══════════════════════════════════════════════ */

function TestimonialsSection() {
  const testimonials = [
    { name: 'Rajesh Mehta', role: 'Director, Mehta Exports Pvt. Ltd.', location: 'Surat, Gujarat',
      text: 'TradeAI saved us 15 hours per week on documentation and compliance. The HS Code classifier alone has paid for itself — no more customs delays due to wrong classifications.', rating: 5 },
    { name: 'Priya Sharma', role: 'Import Manager, ShipRight Logistics', location: 'Mumbai, Maharashtra',
      text: 'We were paying a CHA ₹50,000/month just for duty calculations and document prep. TradeAI Pro does it all for ₹2,999. The FTA benefit finder found us ₹3.2 lakh in savings we were leaving on the table.', rating: 5 },
    { name: 'Anand Krishnan', role: 'Founder, TechTrade Solutions', location: 'Chennai, Tamil Nadu',
      text: 'As a first-time exporter, I was overwhelmed by DGFT regulations. TradeGuide AI walked me through every step — from IEC registration to getting my first shipping bill. Incredible tool.', rating: 5 },
  ];

  return (
    <section className="py-20 px-6 bg-white/[0.01]">
      <div className="max-w-6xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
          <span className="badge badge-blue mb-4 inline-block">TESTIMONIALS</span>
          <h2 className="font-heading text-3xl md:text-4xl font-bold text-white-off mb-3">Trusted by Indian Traders</h2>
          <p className="text-gray-text">See what businesses across India are saying</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t, i) => (
            <motion.div key={t.name} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.12 }}
              className="glass-card rounded-2xl p-6">
              <div className="flex gap-0.5 mb-4">
                {Array.from({ length: t.rating }).map((_, j) => (
                  <Star key={j} size={14} className="text-gold fill-gold" />
                ))}
              </div>
              <p className="text-sm text-white-off leading-relaxed mb-5">&quot;{t.text}&quot;</p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-saffron/10 flex items-center justify-center text-saffron font-heading font-bold text-sm">
                  {t.name.split(' ').map((n) => n[0]).join('')}
                </div>
                <div>
                  <p className="text-sm font-medium text-white-off">{t.name}</p>
                  <p className="text-xs text-gray-text">{t.role}</p>
                  <p className="text-[10px] text-gray-text flex items-center gap-1 mt-0.5"><MapPin size={8} /> {t.location}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════
   NAVBAR
   ═══════════════════════════════════════════════ */

function DemoNavbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-40 glass border-b border-white/8">
      <div className="bg-gradient-to-r from-saffron/10 to-orange-500/10 border-b border-saffron/20 text-white text-center py-2.5 px-4">
        <p className="text-xs md:text-sm font-medium flex items-center justify-center gap-2 text-white-off">
          <Sparkles size={14} className="text-saffron" />
          <span>DEMO MODE — Explore all 18 TradeAI tools with sample data</span>
          <Link href="/register" className="underline underline-offset-2 font-bold text-saffron hover:text-saffron-light ml-2 hidden sm:inline">Start Free Trial &rarr;</Link>
        </p>
      </div>
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-3 flex items-center justify-between">
        <Link href="/"><LogoFull size="small" /></Link>
        <div className="hidden md:flex items-center gap-6">
          <Link href="/pricing" className="text-sm text-gray-text hover:text-white-off transition-colors">Pricing</Link>
          <Link href="/about" className="text-sm text-gray-text hover:text-white-off transition-colors">About</Link>
          <Link href="/login" className="text-sm text-gray-text hover:text-white-off transition-colors">Sign In</Link>
          <Link href="/register" className="px-5 py-2 bg-saffron hover:bg-saffron-light text-white rounded-xl text-sm font-medium transition-colors btn-glow">Start Free Trial</Link>
        </div>
        <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden text-white-off p-1 cursor-pointer">
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
      <AnimatePresence>
        {menuOpen && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            className="md:hidden border-t border-white/8 bg-navy overflow-hidden">
            <div className="px-4 py-4 flex flex-col gap-3">
              <Link href="/pricing" className="text-sm text-gray-text hover:text-white-off py-2">Pricing</Link>
              <Link href="/about" className="text-sm text-gray-text hover:text-white-off py-2">About</Link>
              <Link href="/login" className="text-sm text-gray-text hover:text-white-off py-2">Sign In</Link>
              <Link href="/register" className="block text-center py-2.5 bg-saffron hover:bg-saffron-light text-white rounded-xl text-sm font-medium">Start Free Trial</Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}

/* ═══════════════════════════════════════════════
   MAIN PAGE
   ═══════════════════════════════════════════════ */

export default function DemoPage() {
  return (
    <div className="min-h-screen bg-navy text-white-off">
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0" style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.015) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.015) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
        }} />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, #FF6F00 0%, transparent 70%)' }} />
        <div className="absolute bottom-1/3 right-0 w-[600px] h-[600px] rounded-full opacity-5"
          style={{ background: 'radial-gradient(circle, #1a5eff 0%, transparent 70%)' }} />
      </div>

      <DemoNavbar />

      {/* HERO */}
      <section className="pt-36 md:pt-40 pb-16 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-saffron/10 border border-saffron/20 text-saffron text-sm font-medium mb-6">
              <Sparkles size={14} /> Interactive Demo — No Sign Up Required
            </span>
          </motion.div>
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}
            className="font-heading text-4xl md:text-6xl lg:text-7xl font-extrabold leading-tight mb-6">
            <span className="text-gradient-saffron">18 AI Tools</span> for{' '}
            <span className="text-gradient-blue">Indian Trade</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg md:text-xl text-gray-text max-w-2xl mx-auto mb-4">
            HS codes, duty calculations, compliance, trade finance, and more — preview our top tools with real Indian trade data. No credit card needed.
          </motion.p>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.3 }}
            className="text-base text-gray-text mb-8">
            व्यापार को आसान बनाएं — AI की ताकत से
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.4 }}
            className="flex flex-col sm:flex-row gap-3 justify-center">
            <a href="#free-tools" className="px-6 py-3 bg-saffron hover:bg-saffron-light text-white rounded-xl text-base font-medium transition-colors btn-glow inline-flex items-center justify-center gap-2">
              <Zap size={18} /> Try Tools Below
            </a>
            <Link href="/register" className="px-6 py-3 bg-white/5 hover:bg-white/10 border border-white/10 text-white-off rounded-xl text-base font-medium transition-colors inline-flex items-center justify-center gap-2">
              Start Free Trial <ArrowRight size={16} />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* TRUST BAR */}
      <section className="pb-12 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-xs text-gray-text">
            {[
              { icon: ShieldCheck, text: 'DGFT Registered' },
              { icon: Lock, text: 'Bank-Grade Encryption' },
              { icon: BarChart2, text: 'CBIC Data Sourced' },
              { icon: Scale, text: 'DPDP Act Compliant' },
              { icon: Zap, text: '99.9% Uptime' },
            ].map((item) => (
              <span key={item.text} className="flex items-center gap-1.5">
                <item.icon size={12} className="text-saffron/70" />{item.text}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ TOOL DEMOS (5 highlights) ═══ */}
      <section id="free-tools" className="pb-16 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-10">
            <span className="badge badge-saffron mb-4 inline-block">TOOL PREVIEWS</span>
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-white-off mb-3">Try Our Top Tools — Live</h2>
            <p className="text-gray-text max-w-xl mx-auto">Here are 5 of our 18 AI tools. Interactive demos with realistic Indian trade data.</p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <HSCodeDemo />
            <DutyCalculatorDemo />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <TradeIntelDemo />
            <DocumentCheckerDemo />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <FTADemo />

            {/* See All Tools card */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 0.61, 0.36, 1] }}
              className="glass-card rounded-2xl overflow-hidden flex flex-col items-center justify-center p-8 md:p-10 text-center"
            >
              <div className="w-14 h-14 rounded-2xl bg-saffron/10 flex items-center justify-center mb-5">
                <Zap size={28} className="text-saffron" />
              </div>
              <h3 className="font-heading text-xl font-bold text-white-off mb-2">+13 More Tools</h3>
              <p className="text-sm text-gray-text mb-6 max-w-xs">
                Landed Cost Calculator, Sanctions Checker, Freight Predictor, Document Generator, Trade Finance, Compliance Dashboard, and more.
              </p>
              <Link
                href="/register"
                className="px-6 py-3 bg-saffron hover:bg-saffron-light text-white rounded-xl text-sm font-semibold transition-colors btn-glow inline-flex items-center gap-2"
              >
                Unlock All 18 Tools <ArrowRight size={16} />
              </Link>
              <p className="text-xs text-gray-text mt-3">Free plan includes 10 queries — no credit card needed</p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* MID CTA */}
      <section className="py-16 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <motion.div initial={{ opacity: 0, scale: 0.96 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}
            className="p-8 md:p-12 rounded-2xl bg-gradient-to-br from-saffron/10 via-transparent to-blue-light/5 border border-saffron/20">
            <h2 className="font-heading text-2xl md:text-3xl font-bold text-white-off mb-3">Liked what you see?</h2>
            <p className="text-gray-text mb-6 max-w-lg mx-auto">
              Get full access to all 18 tools with real-time data, unlimited queries, and AI-powered insights. Start with 10 free queries — no credit card needed.
            </p>
            <Link href="/register" className="inline-flex items-center gap-2 px-8 py-3.5 bg-saffron hover:bg-saffron-light text-white rounded-xl text-base font-semibold transition-colors btn-glow">
              Start Your Free Trial <ArrowRight size={18} />
            </Link>
            <p className="text-xs text-gray-text mt-4">Free forever plan available. No credit card required.</p>
          </motion.div>
        </div>
      </section>

      <PricingSection />
      <TestimonialsSection />

      {/* FINAL CTA */}
      <section className="py-20 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <h2 className="font-heading text-3xl md:text-5xl font-extrabold text-white-off mb-4">Start Your Free Trial Today</h2>
            <p className="text-lg text-gray-text mb-3 max-w-lg mx-auto">
              Join 2,500+ Indian traders who are saving time, cutting costs, and growing their business with AI.
            </p>
            <p className="text-base text-gray-text mb-8">आज ही शुरू करें — भारत का #1 AI Trade Platform</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center mb-6">
              <Link href="/register" className="px-8 py-3.5 bg-saffron hover:bg-saffron-light text-white rounded-xl text-base font-semibold transition-colors btn-glow inline-flex items-center justify-center gap-2">
                Create Free Account <ArrowRight size={18} />
              </Link>
              <Link href="/contact" className="px-8 py-3.5 bg-white/5 hover:bg-white/10 border border-white/10 text-white-off rounded-xl text-base font-medium transition-colors inline-flex items-center justify-center gap-2">
                <Phone size={16} /> Talk to Sales
              </Link>
            </div>
            <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs text-gray-text">
              <span className="flex items-center gap-1.5"><Check size={12} className="text-green-light" /> Free forever plan</span>
              <span className="flex items-center gap-1.5"><Check size={12} className="text-green-light" /> No credit card required</span>
              <span className="flex items-center gap-1.5"><Check size={12} className="text-green-light" /> Setup in 30 seconds</span>
              <span className="flex items-center gap-1.5"><Check size={12} className="text-green-light" /> Cancel anytime</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/8 py-8 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <LogoFull size="small" />
            <span className="text-xs text-gray-text">India&apos;s AI-Powered Trade Platform</span>
          </div>
          <div className="flex gap-6 text-xs text-gray-text">
            <Link href="/privacy" className="hover:text-white-off transition-colors">Privacy</Link>
            <Link href="/terms" className="hover:text-white-off transition-colors">Terms</Link>
            <Link href="/contact" className="hover:text-white-off transition-colors">Contact</Link>
          </div>
          <p className="text-xs text-gray-text">&copy; 2026 TradeAI India. All rights reserved.</p>
        </div>
      </footer>

      <ChatWidget />
    </div>
  );
}
