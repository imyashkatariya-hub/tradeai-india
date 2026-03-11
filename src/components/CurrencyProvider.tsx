'use client';

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { DEFAULT_CURRENCY, getCurrencyInfo, type CurrencyInfo } from '@/lib/currency';

interface CurrencyContextType {
  currency: string;
  currencyInfo: CurrencyInfo;
  setCurrency: (code: string) => void;
  rates: Record<string, number> | null;
  ratesLoading: boolean;
  ratesUpdatedAt: string | null;
  ratesSource: string | null;
  convert: (amount: number, from: string, to: string) => number;
  formatInCurrency: (amountInINR: number) => string;
}

const CurrencyContext = createContext<CurrencyContextType | null>(null);

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrencyState] = useState<string>(DEFAULT_CURRENCY);
  const [rates, setRates] = useState<Record<string, number> | null>(null);
  const [ratesLoading, setRatesLoading] = useState(true);
  const [ratesUpdatedAt, setRatesUpdatedAt] = useState<string | null>(null);
  const [ratesSource, setRatesSource] = useState<string | null>(null);

  // Load saved preference
  useEffect(() => {
    const saved = localStorage.getItem('tradeai-currency');
    if (saved) setCurrencyState(saved);
  }, []);

  // Fetch exchange rates
  useEffect(() => {
    async function fetchRates() {
      try {
        const res = await fetch('/api/exchange-rates');
        const data = await res.json();
        setRates(data.rates);
        setRatesUpdatedAt(data.cachedAt);
        setRatesSource(data.source || null);
      } catch {
        setRates({ INR: 1, USD: 85.5, EUR: 92.0, GBP: 108.0, AED: 23.3, JPY: 0.57, CNY: 11.8 });
        setRatesUpdatedAt(null);
      } finally {
        setRatesLoading(false);
      }
    }
    fetchRates();
    // Refresh every 30 minutes to stay current
    const interval = setInterval(fetchRates, 30 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const setCurrency = useCallback((code: string) => {
    setCurrencyState(code);
    localStorage.setItem('tradeai-currency', code);
  }, []);

  const convert = useCallback((amount: number, from: string, to: string): number => {
    if (!rates || from === to) return amount;
    const amountInINR = from === 'INR' ? amount : amount * (rates[from] || 1);
    if (to === 'INR') return amountInINR;
    return amountInINR / (rates[to] || 1);
  }, [rates]);

  const formatInCurrency = useCallback((amountInINR: number): string => {
    const info = getCurrencyInfo(currency);
    const converted = convert(amountInINR, 'INR', currency);
    return new Intl.NumberFormat(info.locale, {
      style: 'currency',
      currency: info.code,
      maximumFractionDigits: currency === 'JPY' ? 0 : 2,
    }).format(converted);
  }, [currency, convert]);

  const currencyInfo = getCurrencyInfo(currency);

  return (
    <CurrencyContext.Provider value={{
      currency, currencyInfo, setCurrency,
      rates, ratesLoading, ratesUpdatedAt, ratesSource,
      convert, formatInCurrency,
    }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const context = useContext(CurrencyContext);
  if (!context) throw new Error('useCurrency must be used within CurrencyProvider');
  return context;
}
