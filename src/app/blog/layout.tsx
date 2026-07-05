import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { generatePageMeta } from '@/lib/seo';

export const metadata: Metadata = generatePageMeta({
  title: "Blog — Indian Trade Guides & Insights",
  description: "Guides on Indian import/export — HS codes, customs duty, export documentation, incentives and trade compliance.",
  path: "/blog",
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
