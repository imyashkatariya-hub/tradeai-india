'use client';

import PublicPageLayout from '@/components/PublicPageLayout';
import { Calendar, ArrowRight, Clock, Tag } from 'lucide-react';
import Link from 'next/link';
import { BLOG_POSTS } from '@/lib/blog-data';

export default function BlogPage() {
  return (
    <PublicPageLayout title="TradeAI Blog" subtitle="Insights, guides, and news to help Indian traders succeed in global markets.">
      <div className="max-w-[1200px] mx-auto px-6 pb-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          {BLOG_POSTS.map((post) => {
            const hasDetail = !!post.content;

            const card = (
              <article className="bg-white border border-gray-200 rounded-xl shadow-sm p-6 hover:border-gray-300 transition-colors cursor-pointer group h-full">
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-[13px] font-bold uppercase tracking-wider text-[#2563EB] flex items-center gap-1">
                    <Tag size={10} />{post.category}
                  </span>
                  <span className="text-[#64748B] text-xs flex items-center gap-1">
                    <Clock size={12} /> {post.readTime}
                  </span>
                </div>

                <h2 className="font-heading font-bold text-[18px] text-[#1E293B] mb-2 group-hover:text-[#2563EB] transition-colors">
                  {post.title}
                </h2>
                <p className="text-[15px] text-[#64748B] leading-relaxed mb-4">{post.excerpt}</p>

                <div className="flex items-center justify-between">
                  <span className="text-[#64748B] text-xs flex items-center gap-1">
                    <Calendar size={12} /> {new Date(post.date).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}
                  </span>
                  <span className="text-[#2563EB] text-sm font-medium flex items-center gap-1 group-hover:gap-2 transition-all">
                    {hasDetail ? 'Read More' : 'Coming Soon'} {hasDetail && <ArrowRight size={14} />}
                  </span>
                </div>
              </article>
            );

            return hasDetail ? (
              <Link key={post.slug} href={`/blog/${post.slug}`} className="no-underline">
                {card}
              </Link>
            ) : (
              <div key={post.slug} className="no-underline">
                {card}
              </div>
            );
          })}
        </div>

        {/* Newsletter */}
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-8 text-center">
          <h2 className="font-heading text-[24px] font-bold text-[#1E293B] mb-2">Stay Updated</h2>
          <p className="text-[15px] text-[#64748B] mb-6">Get the latest trade insights and AI tool updates delivered to your inbox.</p>
          <div className="flex gap-3 max-w-md mx-auto">
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-1 bg-white border border-gray-300 rounded-lg px-4 py-2.5 text-[#1E293B] text-sm placeholder:text-gray-400 focus:outline-none focus:border-[#2563EB]"
            />
            <button className="bg-[#F5BA31] hover:bg-[#e5ad2e] text-black px-6 py-2.5 rounded-lg font-bold text-sm transition-colors whitespace-nowrap">
              Subscribe
            </button>
          </div>
          <p className="text-[#94A3B8] text-xs mt-3">No spam. Unsubscribe anytime.</p>
        </div>
      </div>
    </PublicPageLayout>
  );
}
