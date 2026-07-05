import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { generatePageMeta } from '@/lib/seo';

export const metadata: Metadata = generatePageMeta({
  title: "Privacy Policy",
  description: "TradeAI India privacy policy — how we collect, use and protect your data under India's DPDP Act.",
  path: "/privacy",
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
