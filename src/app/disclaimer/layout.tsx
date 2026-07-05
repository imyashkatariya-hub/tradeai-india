import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { generatePageMeta } from '@/lib/seo';

export const metadata: Metadata = generatePageMeta({
  title: "Disclaimer",
  description: "TradeAI India disclaimer — AI-generated analysis is for reference; verify with official sources and a licensed CHA.",
  path: "/disclaimer",
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
