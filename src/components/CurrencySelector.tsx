'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, RefreshCw, Wifi } from 'lucide-react';
import { useCurrency } from './CurrencyProvider';
import { SUPPORTED_CURRENCIES } from '@/lib/currency';

export default function CurrencySelector() {
  const [open, setOpen] = useState(false);
  const { currency, currencyInfo, setCurrency, rates, ratesLoading, ratesUpdatedAt } = useCurrency();

  const rateDisplay = rates && currency !== 'INR'
    ? `1 ${currency} = ₹${rates[currency]?.toFixed(2)}`
    : rates
      ? `1 USD = ₹${rates['USD']?.toFixed(2)}`
      : null;

  // Format "last updated" time
  const getTimeAgo = (isoDate: string | null) => {
    if (!isoDate) return null;
    const diff = Date.now() - new Date(isoDate).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    return `${hrs}h ago`;
  };

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 text-text-secondary hover:text-teal transition-colors px-2.5 py-1.5 rounded-lg hover:bg-gray-100 text-sm"
      >
        <span className="text-base">{currencyInfo.flag}</span>
        <span className="font-medium text-text-primary">{currencyInfo.symbol}</span>
        {rateDisplay && (
          <span className="hidden md:inline text-xs text-text-secondary ml-0.5">{rateDisplay}</span>
        )}
        {ratesLoading && <RefreshCw size={12} className="animate-spin text-text-secondary" />}
        {!ratesLoading && rates && (
          <Wifi size={10} className="text-green-light hidden md:inline" />
        )}
        <ChevronDown size={12} className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className="absolute right-0 mt-2 w-60 bg-white border border-border-light rounded-xl shadow-2xl shadow-black/10 py-2 z-20"
            >
              <div className="px-3 py-2 border-b border-border-light">
                <div className="flex items-center justify-between">
                  <p className="text-text-secondary text-[10px] font-bold uppercase tracking-widest">Live Rates</p>
                  {ratesUpdatedAt && (
                    <span className="flex items-center gap-1 text-[10px] text-green-light">
                      <span className="w-1.5 h-1.5 bg-green-light rounded-full" style={{ animation: 'pulse-dot 2s infinite' }} />
                      {getTimeAgo(ratesUpdatedAt)}
                    </span>
                  )}
                </div>
              </div>
              {SUPPORTED_CURRENCIES.map((c) => (
                <button
                  key={c.code}
                  onClick={() => { setCurrency(c.code); setOpen(false); }}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-sm transition-colors ${
                    currency === c.code
                      ? 'text-saffron bg-saffron/5'
                      : 'text-text-secondary hover:text-teal hover:bg-gray-50'
                  }`}
                >
                  <span className="text-base w-6 text-center">{c.flag}</span>
                  <span className="font-medium">{c.code}</span>
                  <span className="text-xs text-text-secondary/60">{c.symbol}</span>
                  {rates && c.code !== 'INR' && rates[c.code] && (
                    <span className="ml-auto text-xs text-text-secondary/50">₹{rates[c.code].toFixed(2)}</span>
                  )}
                </button>
              ))}
              <div className="px-3 pt-2 pb-1 border-t border-border-light mt-1">
                <p className="text-[9px] text-text-secondary/40 text-center">Rates refresh every 30 min</p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
