'use client';

import PublicPageLayout from '@/components/PublicPageLayout';
import { Calendar, ArrowRight, Clock, Tag } from 'lucide-react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { BLOG_POSTS } from '@/lib/blog-data';

export default function BlogPage() {
  return (
    <PublicPageLayout title="TradeAI Blog" subtitle="Insights, guides, and news to help Indian traders succeed in global markets.">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
        {BLOG_POSTS.map((post, i) => {
          const hasDetail = !!post.content;

          const card = (
            <motion.article
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.08 }}
              className="glass-card rounded-2xl p-6 hover:border-white/15 transition-all cursor-pointer group h-full"
            >
              <div className="flex items-center gap-3 mb-3">
                <span className={`badge badge-${post.categoryColor}`}>
                  <Tag size={10} />{post.category}
                </span>
                <span className="text-gray-text text-xs flex items-center gap-1">
                  <Clock size={12} /> {post.readTime}
                </span>
              </div>

              <h2 className="font-heading font-bold text-lg text-white-off mb-2 group-hover:text-saffron transition-colors">
                {post.title}
              </h2>
              <p className="text-gray-text text-sm leading-relaxed mb-4">{post.excerpt}</p>

              <div className="flex items-center justify-between">
                <span className="text-gray-text text-xs flex items-center gap-1">
                  <Calendar size={12} /> {new Date(post.date).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}
                </span>
                <span className="text-saffron text-sm font-medium flex items-center gap-1 group-hover:gap-2 transition-all">
                  {hasDetail ? 'Read More' : 'Coming Soon'} {hasDetail && <ArrowRight size={14} />}
                </span>
              </div>
            </motion.article>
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
      <div className="glass-card rounded-2xl p-8 text-center">
        <h2 className="font-heading text-xl font-bold text-white-off mb-2">Stay Updated</h2>
        <p className="text-gray-text text-sm mb-6">Get the latest trade insights and AI tool updates delivered to your inbox.</p>
        <div className="flex gap-3 max-w-md mx-auto">
          <input
            type="email"
            placeholder="Enter your email"
            className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white-off text-sm placeholder:text-gray-text/50 focus:outline-none focus:border-saffron/40"
          />
          <button className="bg-saffron hover:bg-saffron-light text-white px-6 py-2.5 rounded-xl font-semibold text-sm transition-all whitespace-nowrap">
            Subscribe
          </button>
        </div>
        <p className="text-gray-text/50 text-xs mt-3">No spam. Unsubscribe anytime.</p>
      </div>
    </PublicPageLayout>
  );
}
