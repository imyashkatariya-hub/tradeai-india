'use client';

import { notFound } from 'next/navigation';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import PublicPageLayout from '@/components/PublicPageLayout';
import { FadeIn, ScrollReveal, HoverScale } from '@/components/motion';
import { getPostBySlug, BLOG_POSTS } from '@/lib/blog-data';
import { Clock, Calendar, User, Tag, ArrowLeft, ArrowRight, Share2 } from 'lucide-react';

export default function BlogPostClient({ slug }: { slug: string }) {
  const post = getPostBySlug(slug);
  if (!post || !post.content) notFound();

  const relatedPosts = post.relatedSlugs
    .map((s) => BLOG_POSTS.find((p) => p.slug === s))
    .filter(Boolean);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
  };

  return (
    <PublicPageLayout title="" subtitle="">
      <div className="max-w-4xl mx-auto px-6 pb-20">
        {/* Breadcrumbs */}
        <FadeIn>
          <nav className="flex items-center gap-2 text-sm text-text-secondary mb-8">
            <Link href="/" className="hover:text-teal transition-colors">Home</Link>
            <span>/</span>
            <Link href="/blog" className="hover:text-teal transition-colors">Blog</Link>
            <span>/</span>
            <span className="text-text-primary truncate">{post.title}</span>
          </nav>
        </FadeIn>

        {/* Article Header */}
        <FadeIn delay={0.1}>
          <div className="mb-10">
            <span className={`badge badge-${post.categoryColor} mb-4`}>
              <Tag size={10} />
              {post.category}
            </span>
            <h1 className="font-heading text-3xl md:text-4xl lg:text-5xl font-extrabold text-text-primary leading-tight mb-5">
              {post.title}
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-sm text-text-secondary">
              <span className="flex items-center gap-1.5">
                <User size={14} />
                {post.author}
              </span>
              <span className="flex items-center gap-1.5">
                <Calendar size={14} />
                {new Date(post.date).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock size={14} />
                {post.readTime}
              </span>
            </div>
          </div>
        </FadeIn>

        {/* Article Body */}
        <FadeIn delay={0.2}>
          <article className="prose-article mb-16">
            <ReactMarkdown>{post.content}</ReactMarkdown>
          </article>
        </FadeIn>

        {/* Share + Author */}
        <ScrollReveal>
          <div className="flex flex-col md:flex-row items-start gap-6 mb-16 pt-8 border-t border-border-light">
            {/* Author */}
            <div className="flex items-center gap-4 flex-1">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-saffron to-saffron-light flex items-center justify-center text-white font-bold text-lg">
                {post.author.split(' ').map(n => n[0]).join('')}
              </div>
              <div>
                <p className="text-text-primary font-semibold text-sm">{post.author}</p>
                <p className="text-text-secondary text-xs">{post.authorRole}</p>
              </div>
            </div>
            {/* Share */}
            <button
              onClick={handleCopyLink}
              className="flex items-center gap-2 bg-gray-50 hover:bg-gray-100 border border-border-light text-text-secondary hover:text-teal px-4 py-2 rounded-lg text-sm transition-all"
            >
              <Share2 size={14} /> Copy Link
            </button>
          </div>
        </ScrollReveal>

        {/* CTA */}
        <ScrollReveal>
          <div className="dash-card rounded-2xl p-8 text-center mb-16">
            <h3 className="font-heading text-xl font-bold text-text-primary mb-2">Try TradeAI Free</h3>
            <p className="text-text-secondary text-sm mb-6">10 AI queries per month. No credit card required.</p>
            <Link href="/register" className="inline-flex items-center gap-2 bg-saffron hover:bg-saffron-light text-white px-6 py-3 rounded-xl font-semibold transition-all btn-glow">
              Start Free <ArrowRight size={16} />
            </Link>
          </div>
        </ScrollReveal>

        {/* Related Posts */}
        {relatedPosts.length > 0 && (
          <ScrollReveal>
            <h3 className="font-heading text-2xl font-bold text-text-primary mb-6">Related Articles</h3>
            <div className="grid md:grid-cols-2 gap-5">
              {relatedPosts.map((rp) => rp && (
                <Link key={rp.slug} href={rp.content ? `/blog/${rp.slug}` : '/blog'} className="no-underline">
                  <HoverScale>
                    <div className="dash-card rounded-xl p-5 h-full">
                      <span className={`badge badge-${rp.categoryColor} mb-3`}>{rp.category}</span>
                      <h4 className="font-heading font-bold text-text-primary text-sm mb-2 line-clamp-2">{rp.title}</h4>
                      <p className="text-text-secondary text-xs line-clamp-2">{rp.excerpt}</p>
                    </div>
                  </HoverScale>
                </Link>
              ))}
            </div>
          </ScrollReveal>
        )}

        {/* Back to Blog */}
        <div className="mt-12 text-center">
          <Link href="/blog" className="inline-flex items-center gap-2 text-blue-light text-sm font-medium hover:underline">
            <ArrowLeft size={14} /> Back to all articles
          </Link>
        </div>
      </div>
    </PublicPageLayout>
  );
}
