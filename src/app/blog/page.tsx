'use client';

import PublicPageLayout from '@/components/PublicPageLayout';
import { Calendar, ArrowRight, Clock, Tag } from 'lucide-react';
import { motion } from 'framer-motion';
import Link from 'next/link';

const blogPosts = [
  {
    title: 'Complete Guide to HS Code Classification for Indian Exporters',
    excerpt: 'Learn how to correctly classify your products using the ITC-HS code system. Wrong classification is the #1 reason for shipment delays at Indian ports.',
    date: 'March 5, 2025',
    readTime: '8 min read',
    tag: 'Guide',
    color: 'text-blue-light bg-blue-brand/10 border-blue-brand/20',
  },
  {
    title: 'How AI is Transforming India\'s Import-Export Industry',
    excerpt: 'From automated customs declarations to intelligent buyer matching — discover how artificial intelligence is revolutionizing trade operations.',
    date: 'February 28, 2025',
    readTime: '6 min read',
    tag: 'Industry',
    color: 'text-saffron bg-saffron/10 border-saffron/20',
  },
  {
    title: 'Understanding Customs Duty: BCD, IGST, SWS Explained',
    excerpt: 'A comprehensive breakdown of all duty components — Basic Customs Duty, IGST, Social Welfare Surcharge, and Anti-Dumping Duty for Indian importers.',
    date: 'February 20, 2025',
    readTime: '10 min read',
    tag: 'Education',
    color: 'text-green-light bg-green-brand/10 border-green-light/20',
  },
  {
    title: 'Top 10 Export Products from India in 2025',
    excerpt: 'Discover the most exported products from India this year — from petroleum to textiles, gems to pharmaceuticals. Data-driven insights for exporters.',
    date: 'February 15, 2025',
    readTime: '5 min read',
    tag: 'Insights',
    color: 'text-gold bg-gold/10 border-gold/20',
  },
  {
    title: 'Document Checklist: Everything You Need for Customs Clearance',
    excerpt: 'Bill of Lading, Commercial Invoice, Packing List, Certificate of Origin — a complete checklist of documents required for smooth customs clearance.',
    date: 'February 10, 2025',
    readTime: '7 min read',
    tag: 'Guide',
    color: 'text-blue-light bg-blue-brand/10 border-blue-brand/20',
  },
  {
    title: 'New DGFT Trade Policy Updates: What Changed in 2025',
    excerpt: 'Stay updated with the latest trade policy changes from the Directorate General of Foreign Trade. Key amendments every trader should know.',
    date: 'February 1, 2025',
    readTime: '4 min read',
    tag: 'News',
    color: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
  },
];

export default function BlogPage() {
  return (
    <PublicPageLayout title="TradeAI Blog" subtitle="Insights, guides, and news to help Indian traders succeed in global markets.">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
        {blogPosts.map((post, i) => (
          <motion.article
            key={post.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + i * 0.08 }}
            className="glass-card rounded-2xl p-6 hover:border-white/15 transition-all cursor-pointer group"
          >
            <div className="flex items-center gap-3 mb-3">
              <span className={`text-[11px] px-2.5 py-0.5 rounded-full border font-medium ${post.color}`}>
                <Tag size={10} className="inline mr-1" />{post.tag}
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
                <Calendar size={12} /> {post.date}
              </span>
              <span className="text-saffron text-sm font-medium flex items-center gap-1 group-hover:gap-2 transition-all">
                Read More <ArrowRight size={14} />
              </span>
            </div>
          </motion.article>
        ))}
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
