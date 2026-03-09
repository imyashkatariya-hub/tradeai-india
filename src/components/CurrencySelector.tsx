'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, RefreshCw } from 'lucide-react';
import { useCurrency } from './CurrencyProvider';
import { SUPPORTED_CURRENCIES } from '@/lib/currency';

export default function CurrencySelector() {
  const [open, setOpen] = useState(false);
  const { currency, currencyInfo, setCurrency, rates, ratesLoading } = useCurrency();

  const rateDisplay = rates && currency !== 'INR'
    ? `1 ${currency} = ₹${rates[currency]?.toFixed(1)}`
    : rates
      ? `1 USD = ₹${rates['USD']?.toFixed(1)}`
      : null;

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 text-gray-text hover:text-white-off transition-colors px-2.5 py-1.5 rounded-lg hover:bg-white/5 text-sm"
      >
        <span className="text-base">{currencyInfo.flag}</span>
        <span className="font-medium text-white-off">{currencyInfo.symbol}</span>
        {rateDisplay && (
          <span className="hidden md:inline text-xs text-gray-text ml-0.5">{rateDisplay}</span>
        )}
        {ratesLoading && <RefreshCw size={12} className="animate-spin text-gray-text" />}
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
              className="absolute right-0 mt-2 w-56 glass rounded-xl shadow-2xl shadow-black/30 py-2 z-20"
            >
              <div className="px-3 py-2 border-b border-white/8">
                <p className="text-gray-text text-[10px] font-bold uppercase tracking-widest">Currency</p>
              </div>
              {SUPPORTED_CURRENCIES.map((c) => (
                <button
                  key={c.code}
                  onClick={() => { setCurrency(c.code); setOpen(false); }}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-sm transition-colors ${
                    currency === c.code
                      ? 'text-saffron bg-saffron/5'
                      : 'text-gray-text hover:text-white-off hover:bg-white/5'
                  }`}
                >
                  <span className="text-base w-6 text-center">{c.flag}</span>
                  <span className="font-medium">{c.code}</span>
                  <span className="text-xs text-gray-text/60">{c.symbol}</span>
                  {rates && c.code !== 'INR' && (
                    <span className="ml-auto text-xs text-gray-text/50">₹{rates[c.code]?.toFixed(1)}</span>
                  )}
                </button>
              ))}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
