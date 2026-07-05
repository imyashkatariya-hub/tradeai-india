import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { generatePageMeta } from '@/lib/seo';

export const metadata: Metadata = generatePageMeta({
  title: "Trade Glossary — Import/Export Terms Explained",
  description: "Plain-English definitions of Indian trade terms: HS code, BCD, IGST, IEC, RoDTEP, LC, Incoterms and more.",
  path: "/glossary",
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
