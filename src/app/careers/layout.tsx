import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { generatePageMeta } from '@/lib/seo';

export const metadata: Metadata = generatePageMeta({
  title: "Careers",
  description: "Join TradeAI India — help build the AI platform powering Indian import/export trade.",
  path: "/careers",
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
