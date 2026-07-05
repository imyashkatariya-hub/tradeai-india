import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { generatePageMeta } from '@/lib/seo';

export const metadata: Metadata = generatePageMeta({
  title: "Interactive Demo — Try Our AI Trade Tools",
  description: "Try TradeAI India's tools live with real Indian trade data — HS codes, duty, compliance and more. No sign-up required.",
  path: "/demo",
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
