import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { generatePageMeta } from '@/lib/seo';

export const metadata: Metadata = generatePageMeta({
  title: "Terms of Service",
  description: "TradeAI India terms of service — the rules for using our AI trade compliance platform.",
  path: "/terms",
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
