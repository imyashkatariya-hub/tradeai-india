import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { generatePageMeta } from '@/lib/seo';

export const metadata: Metadata = generatePageMeta({
  title: "Contact Us",
  description: "Get in touch with the TradeAI India team for support, partnerships, or enterprise enquiries.",
  path: "/contact",
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
