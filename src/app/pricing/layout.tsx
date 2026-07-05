import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { generatePageMeta } from '@/lib/seo';

export const metadata: Metadata = generatePageMeta({
  title: "Pricing — Free, Pro & Business Plans",
  description: "Simple, transparent pricing for TradeAI India. Start free; upgrade for unmasked verified buyer contacts, unlimited searches and premium tools. UPI, card & netbanking.",
  path: "/pricing",
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
