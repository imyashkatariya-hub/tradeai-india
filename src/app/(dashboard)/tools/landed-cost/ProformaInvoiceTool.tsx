'use client';

import { useMemo, useState } from 'react';
import { Plus, Trash2, Printer, RotateCcw } from 'lucide-react';

// Client-side Proforma Invoice / Quotation generator. No AI, no API cost —
// fills a professional PI that the exporter can print or save as PDF and send.

interface LineItem { desc: string; hs: string; qty: string; unit: string; price: string }

const INCOTERMS = ['EXW', 'FOB', 'CFR', 'CIF', 'CPT', 'CIP', 'DAP', 'DDP'];
const CURRENCIES = ['USD', 'EUR', 'GBP', 'AED', 'INR', 'SGD', 'AUD', 'JPY', 'CNY'];

const ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
  'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
function threeDigits(n: number): string {
  let s = '';
  if (n >= 100) { s += ONES[Math.floor(n / 100)] + ' Hundred '; n %= 100; }
  if (n >= 20) { s += TENS[Math.floor(n / 10)] + ' '; n %= 10; }
  if (n > 0) s += ONES[n] + ' ';
  return s;
}
function numberToWords(num: number): string {
  if (!isFinite(num) || num <= 0) return 'Zero';
  let n = Math.floor(num);
  const scales = [['Billion', 1e9], ['Million', 1e6], ['Thousand', 1e3]] as const;
  let out = '';
  for (const [name, value] of scales) {
    if (n >= value) { out += threeDigits(Math.floor(n / value)) + name + ' '; n %= value; }
  }
  out += threeDigits(n);
  return out.trim().replace(/\s+/g, ' ');
}

export function ProformaInvoiceTool() {
  const [ex, setEx] = useState({ name: '', addr: '', gstin: '', iec: '', contact: '' });
  const [buyer, setBuyer] = useState({ name: '', addr: '', country: '', contact: '' });
  const [meta, setMeta] = useState({
    piNo: `PI-${new Date().getFullYear()}-0001`, // editable; user sets their own sequence
    date: new Date().toISOString().slice(0, 10),
    validity: '30 days',
  });
  const [terms, setTerms] = useState({
    incoterm: 'FOB', currency: 'USD', pol: '', pod: '', origin: 'India', payment: '100% advance by T/T',
  });
  const [items, setItems] = useState<LineItem[]>([{ desc: '', hs: '', qty: '', unit: 'PCS', price: '' }]);
  const [charges, setCharges] = useState({ freight: '', insurance: '', other: '' });
  const [bank, setBank] = useState({ name: '', account: '', swift: '', ifsc: '' });

  const fmt = (n: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: terms.currency, currencyDisplay: 'narrowSymbol' }).format(isFinite(n) ? n : 0);

  const calc = useMemo(() => {
    const lines = items.map((it) => (parseFloat(it.qty) || 0) * (parseFloat(it.price) || 0));
    const subtotal = lines.reduce((a, b) => a + b, 0);
    const extra = (parseFloat(charges.freight) || 0) + (parseFloat(charges.insurance) || 0) + (parseFloat(charges.other) || 0);
    const total = subtotal + extra;
    return { lines, subtotal, extra, total };
  }, [items, charges]);

  const updateItem = (i: number, patch: Partial<LineItem>) =>
    setItems((prev) => prev.map((it, idx) => (idx === i ? { ...it, ...patch } : it)));
  const addItem = () => setItems((p) => [...p, { desc: '', hs: '', qty: '', unit: 'PCS', price: '' }]);
  const removeItem = (i: number) => setItems((p) => (p.length > 1 ? p.filter((_, idx) => idx !== i) : p));

  const reset = () => {
    setEx({ name: '', addr: '', gstin: '', iec: '', contact: '' });
    setBuyer({ name: '', addr: '', country: '', contact: '' });
    setItems([{ desc: '', hs: '', qty: '', unit: 'PCS', price: '' }]);
    setCharges({ freight: '', insurance: '', other: '' });
    setBank({ name: '', account: '', swift: '', ifsc: '' });
  };

  const inputCls = 'w-full bg-white border border-[#E5E7EB] rounded-lg px-3 py-2 text-sm text-[#1A1A1A] focus:outline-none focus:border-[#1565C0]/50';
  const field = (label: string, value: string, onChange: (v: string) => void, ph = '') => (
    <div>
      <label className="text-xs text-[#6B7280] mb-1 block">{label}</label>
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={ph} className={inputCls} />
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto pb-16">
      <style>{`@media print {
        body * { visibility: hidden !important; }
        #pi-doc, #pi-doc * { visibility: visible !important; }
        #pi-doc { position: absolute; left: 0; top: 0; width: 100%; padding: 24px; }
        .no-print { display: none !important; }
      }`}</style>

      <div className="flex items-center justify-between mb-4 no-print">
        <div>
          <h1 className="text-2xl font-bold text-[#1A1A1A]">Quotation / Proforma Invoice</h1>
          <p className="text-sm text-[#6B7280]">Fill the details, then print or save as PDF to send your buyer.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={reset} className="flex items-center gap-1.5 text-sm text-[#6B7280] hover:text-[#1565C0] px-3 py-2 rounded-md hover:bg-[#F7F7F7]"><RotateCcw size={15} /> Reset</button>
          <button onClick={() => window.print()} className="flex items-center gap-1.5 text-sm font-medium bg-[#FFC107] hover:bg-[#FFB300] text-[#1A1A1A] px-4 py-2 rounded-md"><Printer size={15} /> Download / Print PDF</button>
        </div>
      </div>

      {/* ── Editor ── */}
      <div className="grid md:grid-cols-2 gap-4 mb-4 no-print">
        <div className="bg-white border border-[#E5E7EB] rounded-2xl p-4 shadow-sm space-y-3">
          <p className="text-xs font-bold uppercase tracking-wide text-[#9CA3AF]">Exporter (From)</p>
          {field('Company name', ex.name, (v) => setEx({ ...ex, name: v }), 'Your company')}
          {field('Address', ex.addr, (v) => setEx({ ...ex, addr: v }))}
          <div className="grid grid-cols-2 gap-2">
            {field('GSTIN', ex.gstin, (v) => setEx({ ...ex, gstin: v }))}
            {field('IEC', ex.iec, (v) => setEx({ ...ex, iec: v }))}
          </div>
          {field('Contact (email / phone)', ex.contact, (v) => setEx({ ...ex, contact: v }))}
        </div>
        <div className="bg-white border border-[#E5E7EB] rounded-2xl p-4 shadow-sm space-y-3">
          <p className="text-xs font-bold uppercase tracking-wide text-[#9CA3AF]">Buyer (To)</p>
          {field('Company name', buyer.name, (v) => setBuyer({ ...buyer, name: v }), 'Buyer company')}
          {field('Address', buyer.addr, (v) => setBuyer({ ...buyer, addr: v }))}
          {field('Country', buyer.country, (v) => setBuyer({ ...buyer, country: v }))}
          {field('Contact', buyer.contact, (v) => setBuyer({ ...buyer, contact: v }))}
        </div>
      </div>

      <div className="bg-white border border-[#E5E7EB] rounded-2xl p-4 shadow-sm mb-4 no-print">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
          {field('PI Number', meta.piNo, (v) => setMeta({ ...meta, piNo: v }))}
          {field('Date', meta.date, (v) => setMeta({ ...meta, date: v }))}
          {field('Validity', meta.validity, (v) => setMeta({ ...meta, validity: v }))}
          <div>
            <label className="text-xs text-[#6B7280] mb-1 block">Currency</label>
            <select value={terms.currency} onChange={(e) => setTerms({ ...terms, currency: e.target.value })} className={inputCls}>
              {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-[#6B7280] mb-1 block">Incoterms</label>
            <select value={terms.incoterm} onChange={(e) => setTerms({ ...terms, incoterm: e.target.value })} className={inputCls}>
              {INCOTERMS.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          {field('Port of Loading', terms.pol, (v) => setTerms({ ...terms, pol: v }))}
          {field('Port of Discharge', terms.pod, (v) => setTerms({ ...terms, pod: v }))}
          {field('Payment Terms', terms.payment, (v) => setTerms({ ...terms, payment: v }))}
        </div>

        <p className="text-xs font-bold uppercase tracking-wide text-[#9CA3AF] mb-2">Line Items</p>
        <div className="space-y-2">
          {items.map((it, i) => (
            <div key={i} className="grid grid-cols-12 gap-2 items-center">
              <input value={it.desc} onChange={(e) => updateItem(i, { desc: e.target.value })} placeholder="Description" className={`${inputCls} col-span-4`} />
              <input value={it.hs} onChange={(e) => updateItem(i, { hs: e.target.value })} placeholder="HS code" className={`${inputCls} col-span-2`} />
              <input value={it.qty} onChange={(e) => updateItem(i, { qty: e.target.value })} placeholder="Qty" inputMode="decimal" className={`${inputCls} col-span-1`} />
              <input value={it.unit} onChange={(e) => updateItem(i, { unit: e.target.value })} placeholder="Unit" className={`${inputCls} col-span-2`} />
              <input value={it.price} onChange={(e) => updateItem(i, { price: e.target.value })} placeholder="Unit price" inputMode="decimal" className={`${inputCls} col-span-2`} />
              <button onClick={() => removeItem(i)} className="col-span-1 text-[#9CA3AF] hover:text-red-500 flex justify-center"><Trash2 size={16} /></button>
            </div>
          ))}
        </div>
        <button onClick={addItem} className="mt-2 flex items-center gap-1.5 text-sm text-[#1565C0] hover:underline"><Plus size={14} /> Add line</button>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-4">
          {field(`Freight (${terms.currency})`, charges.freight, (v) => setCharges({ ...charges, freight: v }))}
          {field(`Insurance (${terms.currency})`, charges.insurance, (v) => setCharges({ ...charges, insurance: v }))}
          {field(`Other charges (${terms.currency})`, charges.other, (v) => setCharges({ ...charges, other: v }))}
        </div>

        <p className="text-xs font-bold uppercase tracking-wide text-[#9CA3AF] mt-4 mb-2">Bank Details (for payment)</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {field('Bank name', bank.name, (v) => setBank({ ...bank, name: v }))}
          {field('Account no.', bank.account, (v) => setBank({ ...bank, account: v }))}
          {field('SWIFT', bank.swift, (v) => setBank({ ...bank, swift: v }))}
          {field('IFSC', bank.ifsc, (v) => setBank({ ...bank, ifsc: v }))}
        </div>
      </div>

      {/* ── Printable document ── */}
      <div id="pi-doc" className="bg-white border border-[#E5E7EB] rounded-2xl p-8 shadow-sm text-[#1A1A1A]">
        <div className="flex items-start justify-between border-b-2 border-[#1A1A1A] pb-4 mb-5">
          <div>
            <h2 className="text-lg font-bold">{ex.name || 'Your Company Name'}</h2>
            <p className="text-xs text-[#4B5563] whitespace-pre-line">{ex.addr || 'Company address'}</p>
            <p className="text-xs text-[#4B5563] mt-1">
              {ex.gstin && <>GSTIN: {ex.gstin}  </>}{ex.iec && <>IEC: {ex.iec}</>}
            </p>
            {ex.contact && <p className="text-xs text-[#4B5563]">{ex.contact}</p>}
          </div>
          <div className="text-right">
            <p className="text-xl font-bold tracking-wide">PROFORMA INVOICE</p>
            <p className="text-xs text-[#4B5563] mt-1">No: {meta.piNo}</p>
            <p className="text-xs text-[#4B5563]">Date: {meta.date}</p>
            <p className="text-xs text-[#4B5563]">Valid: {meta.validity}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6 mb-5 text-sm">
          <div>
            <p className="text-[11px] font-bold uppercase text-[#9CA3AF] mb-1">Buyer</p>
            <p className="font-medium">{buyer.name || '—'}</p>
            <p className="text-xs text-[#4B5563] whitespace-pre-line">{buyer.addr}</p>
            <p className="text-xs text-[#4B5563]">{buyer.country}{buyer.contact ? ` · ${buyer.contact}` : ''}</p>
          </div>
          <div className="text-sm">
            <div className="grid grid-cols-2 gap-x-3 gap-y-0.5 text-xs">
              <span className="text-[#6B7280]">Incoterms</span><span className="font-medium">{terms.incoterm}</span>
              <span className="text-[#6B7280]">Country of Origin</span><span className="font-medium">{terms.origin}</span>
              <span className="text-[#6B7280]">Port of Loading</span><span className="font-medium">{terms.pol || '—'}</span>
              <span className="text-[#6B7280]">Port of Discharge</span><span className="font-medium">{terms.pod || '—'}</span>
              <span className="text-[#6B7280]">Payment</span><span className="font-medium">{terms.payment}</span>
            </div>
          </div>
        </div>

        <table className="w-full text-sm mb-4">
          <thead>
            <tr className="border-y border-[#E5E7EB] text-[11px] uppercase text-[#6B7280]">
              <th className="text-left py-2 font-semibold">Description</th>
              <th className="text-left py-2 font-semibold">HS Code</th>
              <th className="text-right py-2 font-semibold">Qty</th>
              <th className="text-right py-2 font-semibold">Unit Price</th>
              <th className="text-right py-2 font-semibold">Amount</th>
            </tr>
          </thead>
          <tbody>
            {items.map((it, i) => (
              <tr key={i} className="border-b border-[#F0F0F0]">
                <td className="py-2">{it.desc || '—'}</td>
                <td className="py-2 font-mono text-xs">{it.hs}</td>
                <td className="py-2 text-right">{it.qty} {it.unit}</td>
                <td className="py-2 text-right font-mono">{fmt(parseFloat(it.price) || 0)}</td>
                <td className="py-2 text-right font-mono">{fmt(calc.lines[i])}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="flex justify-end">
          <div className="w-64 text-sm space-y-1">
            <div className="flex justify-between"><span className="text-[#6B7280]">Subtotal</span><span className="font-mono">{fmt(calc.subtotal)}</span></div>
            {calc.extra > 0 && <div className="flex justify-between"><span className="text-[#6B7280]">Freight / Insurance / Other</span><span className="font-mono">{fmt(calc.extra)}</span></div>}
            <div className="flex justify-between border-t border-[#1A1A1A] pt-1 mt-1 font-bold">
              <span>Total ({terms.currency})</span><span className="font-mono">{fmt(calc.total)}</span>
            </div>
          </div>
        </div>

        <p className="text-xs text-[#4B5563] mt-3">
          Amount in words: <span className="font-medium">{terms.currency} {numberToWords(calc.total)} only</span>
        </p>

        {(bank.name || bank.account || bank.swift) && (
          <div className="mt-5 pt-4 border-t border-[#E5E7EB] text-xs text-[#4B5563]">
            <p className="font-bold text-[#1A1A1A] mb-1">Bank Details</p>
            <p>{bank.name}{bank.account ? ` · A/C: ${bank.account}` : ''}{bank.swift ? ` · SWIFT: ${bank.swift}` : ''}{bank.ifsc ? ` · IFSC: ${bank.ifsc}` : ''}</p>
          </div>
        )}

        <div className="mt-8 flex justify-between items-end text-xs text-[#4B5563]">
          <p>This is a proforma invoice for quotation purposes and is not a demand for payment.</p>
          <div className="text-center">
            <div className="h-10" />
            <p className="border-t border-[#1A1A1A] pt-1 px-6">Authorised Signatory</p>
          </div>
        </div>
      </div>
    </div>
  );
}
