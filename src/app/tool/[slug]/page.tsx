import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getToolBySlug, getAllToolSlugs } from '@/lib/tool-details';
import { generatePageMeta, softwareAppSchema, faqPageSchema, breadcrumbSchema } from '@/lib/seo';
import ToolDetailClient from './ToolDetailClient';

export async function generateStaticParams() {
  return getAllToolSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool) return {};
  return generatePageMeta({
    title: tool.metaTitle,
    description: tool.metaDescription,
    path: `/tool/${slug}`,
  });
}

export default async function ToolDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool) notFound();

  // Emit SoftwareApplication + FAQPage + Breadcrumb structured data so the tool
  // page is eligible for rich results and FAQ snippets in Google.
  const schemas: object[] = [
    softwareAppSchema(tool),
    breadcrumbSchema([
      { name: 'Home', url: '/' },
      { name: 'Tools', url: '/#tools' },
      { name: tool.title, url: `/tool/${slug}` },
    ]),
  ];
  if (tool.faqs?.length) schemas.push(faqPageSchema(tool.faqs));

  return (
    <>
      {schemas.map((schema, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}
      <ToolDetailClient slug={slug} />
    </>
  );
}
