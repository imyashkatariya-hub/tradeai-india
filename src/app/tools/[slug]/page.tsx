import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getToolBySlug, getAllToolSlugs } from '@/lib/tool-details';
import { generatePageMeta, softwareAppSchema } from '@/lib/seo';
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
    path: `/tools/${slug}`,
  });
}

export default async function ToolDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool) notFound();

  const schema = softwareAppSchema(tool);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <ToolDetailClient slug={slug} />
    </>
  );
}
