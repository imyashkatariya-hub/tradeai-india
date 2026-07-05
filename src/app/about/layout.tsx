import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { generatePageMeta } from '@/lib/seo';

export const metadata: Metadata = generatePageMeta({
  title: "About TradeAI India",
  description: "Learn about TradeAI India — the AI-powered import/export platform for Indian SME traders. Our mission, official data sources, and team.",
  path: "/about",
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
