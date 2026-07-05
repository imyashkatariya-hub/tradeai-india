import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { generatePageMeta } from '@/lib/seo';

export const metadata: Metadata = generatePageMeta({
  title: "Frequently Asked Questions",
  description: "Answers about TradeAI India — HS code accuracy, pricing, official data sources, refunds, and how our AI trade tools work.",
  path: "/faq",
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
