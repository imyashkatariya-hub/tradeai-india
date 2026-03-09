'use client';

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { DEFAULT_CURRENCY, getCurrencyInfo, type CurrencyInfo } from '@/lib/currency';

interface CurrencyContextType {
  currency: string;
  currencyInfo: CurrencyInfo;
  setCurrency: (code: string) => void;
  rates: Record<string, number> | null;
  ratesLoading: boolean;
  convert: (amount: number, from: string, to: string) => number;
  formatInCurrency: (amountInINR: number) => string;
}

const CurrencyContext = createContext<CurrencyContextType | null>(null);

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrencyState] = useState<string>(DEFAULT_CURRENCY);
  const [rates, setRates] = useState<Record<string, number> | null>(null);
  const [ratesLoading, setRatesLoading] = useState(true);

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
      } catch {
        setRates({ INR: 1, USD: 83.5, EUR: 91.0, GBP: 106.0, AED: 22.7, JPY: 0.56, CNY: 11.5 });
      } finally {
        setRatesLoading(false);
      }
    }
    fetchRates();
    const interval = setInterval(fetchRates, 60 * 60 * 1000);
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
      rates, ratesLoading, convert, formatInCurrency,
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
