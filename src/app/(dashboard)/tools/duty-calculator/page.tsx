'use client';

import { useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Copy, RotateCcw, Info } from 'lucide-react';
import toast from 'react-hot-toast';

// Deterministic India import-duty engine. The customs cascade is a fixed formula,
// so this computes it exactly rather than asking an LLM to do arithmetic.
//   Assessable Value (AV) = CIF in INR
//   BCD  = AV × bcd%
//   AIDC = AV × aidc%                     (Agri Infra Dev Cess, on AV)
//   SWS  = BCD × sws%                     (Social Welfare Surcharge, on BCD)
//   IGST = (AV + BCD + AIDC + SWS) × igst%
//   Cess = (AV + BCD + AIDC + SWS) × cess% (Compensation Cess)
//   Total Duty = BCD + AIDC + SWS + IGST + Cess

const inr = (n: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(isFinite(n) ? n : 0);

interface RatesResponse { rates: Record<string, number>; source?: string }

export default function DutyCalculatorPage() {
  const [rates, setRates] = useState<Record<string, number>>({ INR: 1 });
  const [rateSource, setRateSource] = useState<string>('');

  const [hsCode, setHsCode] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [cif, setCif] = useState('');
  const [bcd, setBcd] = useState('10');
  const [sws, setSws] = useState('10');
  const [igst, setIgst] = useState('18');
  const [aidc, setAidc] = useState('0');
  const [cess, setCess] = useState('0');

  useEffect(() => {
    fetch('/api/exchange-rates')
      .then((r) => r.json())
      .then((d: RatesResponse) => {
        if (d?.rates) { setRates(d.rates); setRateSource(d.source || ''); }
      })
      .catch(() => { /* fall back to INR-only */ });
  }, []);

  const result = useMemo(() => {
    const rate = currency === 'INR' ? 1 : rates[currency] || 0;
    const av = (parseFloat(cif) || 0) * rate; // assessable value in INR
    const p = (v: string) => (parseFloat(v) || 0) / 100;
    const bcdAmt = av * p(bcd);
    const aidcAmt = av * p(aidc);
    const swsAmt = bcdAmt * p(sws);
    const igstBase = av + bcdAmt + aidcAmt + swsAmt;
    const igstAmt = igstBase * p(igst);
    const cessAmt = igstBase * p(cess);
    const totalDuty = bcdAmt + aidcAmt + swsAmt + igstAmt + cessAmt;
    const landed = av + totalDuty;
    const effective = av > 0 ? (totalDuty / av) * 100 : 0;
    return { rate, av, bcdAmt, aidcAmt, swsAmt, igstAmt, cessAmt, totalDuty, landed, effective };
  }, [rates, currency, cif, bcd, sws, igst, aidc, cess]);

  const currencies = useMemo(() => {
    const keys = Object.keys(rates);
    return keys.length > 1 ? keys : ['INR', 'USD', 'EUR', 'GBP', 'AED', 'CNY'];
  }, [rates]);

  const reset = () => { setHsCode(''); setCif(''); setBcd('10'); setSws('10'); setIgst('18'); setAidc('0'); setCess('0'); };

  const copy = () => {
    const lines = [
      `Duty breakdown${hsCode ? ` — HS ${hsCode}` : ''}`,
      `Assessable Value (CIF): ${inr(result.av)}`,
      `Basic Customs Duty @ ${bcd}%: ${inr(result.bcdAmt)}`,
      parseFloat(aidc) > 0 ? `AIDC @ ${aidc}%: ${inr(result.aidcAmt)}` : '',
      `Social Welfare Surcharge @ ${sws}% of BCD: ${inr(result.swsAmt)}`,
      `IGST @ ${igst}%: ${inr(result.igstAmt)}`,
      parseFloat(cess) > 0 ? `Compensation Cess @ ${cess}%: ${inr(result.cessAmt)}` : '',
      `Total Duty & Taxes: ${inr(result.totalDuty)}`,
      `Total Landed Cost: ${inr(result.landed)}`,
      `Effective duty rate: ${result.effective.toFixed(1)}% of CIF`,
    ].filter(Boolean).join('\n');
    navigator.clipboard.writeText(lines);
    toast.success('Breakdown copied');
  };

  const rows = [
    { label: 'Assessable Value (CIF in INR)', value: result.av, strong: true },
    { label: `Basic Customs Duty (BCD) @ ${bcd || 0}%`, value: result.bcdAmt },
    ...(parseFloat(aidc) > 0 ? [{ label: `Agri Infra Dev Cess (AIDC) @ ${aidc}%`, value: result.aidcAmt }] : []),
    { label: `Social Welfare Surcharge @ ${sws || 0}% of BCD`, value: result.swsAmt },
    { label: `IGST @ ${igst || 0}%`, value: result.igstAmt },
    ...(parseFloat(cess) > 0 ? [{ label: `Compensation Cess @ ${cess}%`, value: result.cessAmt }] : []),
  ];

  const numField = (label: string, value: string, set: (v: string) => void, suffix = '%') => (
    <div>
      <label className="text-xs text-[#6B7280] mb-1 block">{label}</label>
      <div className="relative">
        <input
          type="number" inputMode="decimal" value={value} onChange={(e) => set(e.target.value)}
          className="w-full bg-white border border-[#E5E7EB] rounded-lg px-3 py-2 text-sm text-[#1A1A1A] focus:outline-none focus:border-[#1565C0]/50"
        />
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#9CA3AF]">{suffix}</span>
      </div>
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto pb-16">
      <div className="flex items-center gap-3 mb-1">
        <Image src="/icons/3d/duty-calc.png" alt="Duty Calculator" width={44} height={44} className="object-contain" />
        <h1 className="text-2xl font-bold text-[#1A1A1A]">Customs Duty Calculator</h1>
      </div>
      <p className="text-sm text-[#6B7280] mb-6">
        Exact BCD + SWS + IGST breakdown for imports into India — computed instantly from the official duty cascade.
      </p>

      <div className="bg-white border border-[#E5E7EB] rounded-2xl p-5 shadow-sm mb-5">
        <div className="grid sm:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="text-xs text-[#6B7280] mb-1 block">HS Code (optional)</label>
            <input value={hsCode} onChange={(e) => setHsCode(e.target.value)} placeholder="e.g. 6109.10.00"
              className="w-full bg-white border border-[#E5E7EB] rounded-lg px-3 py-2 text-sm font-mono text-[#1A1A1A] focus:outline-none focus:border-[#1565C0]/50" />
          </div>
          <div>
            <label className="text-xs text-[#6B7280] mb-1 block">CIF Value</label>
            <div className="flex gap-2">
              <select value={currency} onChange={(e) => setCurrency(e.target.value)}
                className="bg-white border border-[#E5E7EB] rounded-lg px-2 py-2 text-sm text-[#1A1A1A] focus:outline-none focus:border-[#1565C0]/50">
                {currencies.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <input type="number" inputMode="decimal" value={cif} onChange={(e) => setCif(e.target.value)} placeholder="10000"
                className="flex-1 min-w-0 bg-white border border-[#E5E7EB] rounded-lg px-3 py-2 text-sm text-[#1A1A1A] focus:outline-none focus:border-[#1565C0]/50" />
            </div>
            {currency !== 'INR' && result.rate > 0 && (
              <p className="text-[11px] text-[#9CA3AF] mt-1">1 {currency} = ₹{result.rate.toFixed(2)}{rateSource ? ` · ${rateSource}` : ''}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {numField('Basic Customs Duty (BCD)', bcd, setBcd)}
          {numField('Social Welfare Surcharge', sws, setSws)}
          {numField('IGST', igst, setIgst)}
          {numField('AIDC (optional)', aidc, setAidc)}
          {numField('Compensation Cess (optional)', cess, setCess)}
        </div>
      </div>

      <div className="bg-white border border-[#E5E7EB] rounded-2xl p-5 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-bold text-[#1A1A1A]">Duty Breakdown</h2>
          <div className="flex gap-2">
            <button onClick={copy} className="flex items-center gap-1 text-xs text-[#6B7280] hover:text-[#1565C0] px-2 py-1 rounded-md hover:bg-[#F7F7F7]"><Copy size={13} /> Copy</button>
            <button onClick={reset} className="flex items-center gap-1 text-xs text-[#6B7280] hover:text-[#1565C0] px-2 py-1 rounded-md hover:bg-[#F7F7F7]"><RotateCcw size={13} /> Reset</button>
          </div>
        </div>

        <div className="space-y-1">
          {rows.map((r) => (
            <div key={r.label} className={`flex items-center justify-between py-2 border-b border-[#F0F0F0] last:border-0 ${r.strong ? 'font-medium' : ''}`}>
              <span className="text-sm text-[#374151]">{r.label}</span>
              <span className="text-sm font-mono text-[#1A1A1A]">{inr(r.value)}</span>
            </div>
          ))}
        </div>

        <div className="mt-4 p-4 rounded-xl bg-[#1565C0]/[0.06] border border-[#1565C0]/20">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-[#1A1A1A]">Total Duty &amp; Taxes</span>
            <span className="text-lg font-bold font-mono text-[#1565C0]">{inr(result.totalDuty)}</span>
          </div>
          <div className="flex items-center justify-between mt-2 pt-2 border-t border-[#1565C0]/15">
            <span className="text-sm font-bold text-[#1A1A1A]">Total Landed Cost</span>
            <span className="text-lg font-bold font-mono text-[#1A1A1A]">{inr(result.landed)}</span>
          </div>
          <p className="text-xs text-[#6B7280] mt-2">Effective duty rate: {result.effective.toFixed(1)}% of CIF value</p>
        </div>

        <div className="mt-4 flex items-start gap-2 text-xs text-[#6B7280]">
          <Info size={14} className="mt-0.5 flex-shrink-0 text-[#9CA3AF]" />
          <p>
            Rates default to common values — confirm the exact BCD, IGST, cess and any anti-dumping/safeguard duty for HS {hsCode || 'code'} against the{' '}
            <a href="https://www.cbic.gov.in/" target="_blank" rel="noopener noreferrer" className="text-[#1565C0] hover:underline">CBIC tariff</a>.
            Need help finding the right rate? Ask{' '}
            <Link href="/tradeguide" className="text-[#1565C0] hover:underline">TradeGuide</Link>.
          </p>
        </div>
      </div>
    </div>
  );
}
