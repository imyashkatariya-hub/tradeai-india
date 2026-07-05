import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { generatePageMeta } from '@/lib/seo';

export const metadata: Metadata = generatePageMeta({
  title: "Refund Policy — 7-Day Money-Back",
  description: "TradeAI India refund policy with a 7-day money-back guarantee on paid plans.",
  path: "/refund",
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
