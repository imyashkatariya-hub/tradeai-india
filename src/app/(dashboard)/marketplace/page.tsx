'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

const sections = [
  {
    title: 'Products',
    description: 'Browse 20,000+ verified products from Indian exporters across textiles, spices, chemicals, machinery & more.',
    href: '/marketplace/products',
    icon: '/icons/3d/market-products.png',
    color: 'from-teal/20 to-teal/5',
    iconBg: 'bg-teal/15',
    tag: 'Browse',
  },
  {
    title: 'Buying Requirements',
    description: 'View active buying requirements from global buyers. Find leads and submit quotes to grow your export business.',
    href: '/marketplace/buying-requirements',
    icon: '/icons/3d/market-requirements.png',
    color: 'from-saffron/20 to-saffron/5',
    iconBg: 'bg-saffron/15',
    tag: 'Leads',
  },
  {
    title: 'Post a Requirement',
    description: 'Tell us what you need. Post your buying requirement and let verified Indian exporters come to you with quotes.',
    href: '/marketplace/post-requirement',
    icon: '/icons/3d/market-post.png',
    color: 'from-blue-500/20 to-blue-500/5',
    iconBg: 'bg-blue-500/15',
    tag: 'Buyers',
  },
  {
    title: 'Find Suppliers',
    description: 'Search 10,000+ verified Indian manufacturers and exporters by category, location, or product.',
    href: '/marketplace/products?tab=suppliers',
    icon: '/icons/3d/market-suppliers.png',
    color: 'from-purple-500/20 to-purple-500/5',
    iconBg: 'bg-purple-500/15',
    tag: 'Connect',
  },
];

const stats = [
  { label: 'Verified Suppliers', value: '10,000+', icon: '/icons/3d/market-stat-suppliers.png' },
  { label: 'Products Listed', value: '20,000+', icon: '/icons/3d/market-stat-products.png' },
  { label: 'Countries Served', value: '50+', icon: '/icons/3d/market-stat-globe.png' },
  { label: 'Trade Volume', value: '\u20B9500Cr+', icon: '/icons/3d/market-stat-volume.png' },
];

export default function MarketplaceHub() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2.5 rounded-xl bg-saffron/15">
            <Image src="/icons/3d/sidebar-store.png" alt="Marketplace" width={28} height={28} className="object-contain" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-text-primary">B2B Marketplace</h1>
            <p className="text-text-secondary text-sm">Connect with verified Indian exporters and global buyers</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="dash-card rounded-xl p-4 text-center"
          >
            <Image src={stat.icon} alt={stat.label} width={28} height={28} className="object-contain mx-auto mb-2" />
            <p className="text-xl font-bold text-text-primary">{stat.value}</p>
            <p className="text-xs text-text-secondary">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Section Cards */}
      <div className="grid md:grid-cols-2 gap-5">
        {sections.map((section, i) => (
          <motion.div
            key={section.title}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.1 }}
          >
            <Link
              href={section.href}
              className={`group block dash-card rounded-2xl p-6 hover:shadow-lg transition-all bg-gradient-to-br ${section.color} border border-white/10 hover:border-white/20`}
            >
              <div className="flex items-start justify-between mb-4">
                <div className={`p-3 rounded-xl ${section.iconBg}`}>
                  <Image src={section.icon} alt={section.title} width={36} height={36} className="object-contain" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-text-secondary bg-white/10 px-2.5 py-1 rounded-full">
                  {section.tag}
                </span>
              </div>

              <h2 className="text-lg font-bold text-text-primary mb-2 group-hover:text-teal transition-colors">
                {section.title}
              </h2>
              <p className="text-sm text-text-secondary leading-relaxed mb-4">
                {section.description}
              </p>

              <div className="flex items-center gap-1.5 text-sm font-semibold text-teal group-hover:gap-3 transition-all">
                Open <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          </motion.div>
        ))}
      </div>

      {/* Trust Footer */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="mt-8 dash-card rounded-xl p-4 flex items-center justify-center gap-2 text-sm text-text-secondary"
      >
        <Image src="/icons/3d/compliance-shield.png" alt="Verified" width={20} height={20} className="object-contain" />
        All suppliers are KYC-verified with IEC and GSTIN validation
      </motion.div>
    </div>
  );
}
