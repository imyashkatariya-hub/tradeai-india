import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { generatePageMeta } from '@/lib/seo';

export const metadata: Metadata = generatePageMeta({
  title: "Partners & Integrations",
  description: "Partner with TradeAI India — for CHAs, freight forwarders, banks and export promotion councils.",
  path: "/partners",
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
