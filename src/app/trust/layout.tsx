import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { generatePageMeta } from '@/lib/seo';

export const metadata: Metadata = generatePageMeta({
  title: "Trust & Security",
  description: "How TradeAI India protects your data — encryption, DPDP Act compliance, and official government data sources.",
  path: "/trust",
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
