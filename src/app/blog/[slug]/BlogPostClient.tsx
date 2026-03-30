'use client';

import { notFound } from 'next/navigation';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import PublicPageLayout from '@/components/PublicPageLayout';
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
      <div className="max-w-[900px] mx-auto px-6 pb-20">
        {/* Breadcrumbs */}
        <nav className="flex items-center gap-2 text-sm text-[#64748B] mb-8">
          <Link href="/" className="hover:text-[#2563EB] transition-colors">Home</Link>
          <span>/</span>
          <Link href="/blog" className="hover:text-[#2563EB] transition-colors">Blog</Link>
          <span>/</span>
          <span className="text-[#1E293B] truncate">{post.title}</span>
        </nav>

        {/* Article Header */}
        <div className="mb-10">
          <span className="text-[13px] font-bold uppercase tracking-wider text-[#2563EB] flex items-center gap-1 mb-4">
            <Tag size={10} />
            {post.category}
          </span>
          <h1 className="font-heading text-3xl md:text-4xl lg:text-[42px] font-bold text-[#1E293B] leading-tight mb-5">
            {post.title}
          </h1>
          <div className="flex flex-wrap items-center gap-4 text-sm text-[#64748B]">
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

        {/* Article Body */}
        <article className="prose-article mb-16">
          <ReactMarkdown>{post.content}</ReactMarkdown>
        </article>

        {/* Share + Author */}
        <div className="flex flex-col md:flex-row items-start gap-6 mb-16 pt-8 border-t border-gray-200">
          {/* Author */}
          <div className="flex items-center gap-4 flex-1">
            <div className="w-12 h-12 rounded-full bg-[#2563EB] flex items-center justify-center text-white font-bold text-lg">
              {post.author.split(' ').map(n => n[0]).join('')}
            </div>
            <div>
              <p className="text-[#1E293B] font-semibold text-sm">{post.author}</p>
              <p className="text-[#64748B] text-xs">{post.authorRole}</p>
            </div>
          </div>
          {/* Share */}
          <button
            onClick={handleCopyLink}
            className="flex items-center gap-2 bg-white hover:bg-gray-50 border border-gray-200 text-[#64748B] hover:text-[#2563EB] px-4 py-2 rounded-lg text-sm transition-colors"
          >
            <Share2 size={14} /> Copy Link
          </button>
        </div>

        {/* CTA */}
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-8 text-center mb-16">
          <h3 className="font-heading text-[24px] font-bold text-[#1E293B] mb-2">Try TradeAI Free</h3>
          <p className="text-[15px] text-[#64748B] mb-6">10 AI queries per month. No credit card required.</p>
          <Link href="/register" className="inline-flex items-center gap-2 bg-[#F5BA31] hover:bg-[#e5ad2e] text-black px-6 py-3 rounded-lg font-bold transition-colors">
            Start Free <ArrowRight size={16} />
          </Link>
        </div>

        {/* Related Posts */}
        {relatedPosts.length > 0 && (
          <div>
            <h3 className="font-heading text-[28px] font-bold text-[#1E293B] mb-6">Related Articles</h3>
            <div className="grid md:grid-cols-2 gap-6">
              {relatedPosts.map((rp) => rp && (
                <Link key={rp.slug} href={rp.content ? `/blog/${rp.slug}` : '/blog'} className="no-underline">
                  <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-5 h-full hover:border-gray-300 transition-colors">
                    <span className="text-[13px] font-bold uppercase tracking-wider text-[#2563EB] mb-3 block">{rp.category}</span>
                    <h4 className="font-heading font-bold text-[#1E293B] text-sm mb-2 line-clamp-2">{rp.title}</h4>
                    <p className="text-[#64748B] text-xs line-clamp-2">{rp.excerpt}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Back to Blog */}
        <div className="mt-12 text-center">
          <Link href="/blog" className="inline-flex items-center gap-2 text-[#2563EB] text-sm font-medium hover:underline">
            <ArrowLeft size={14} /> Back to all articles
          </Link>
        </div>
      </div>
    </PublicPageLayout>
  );
}
