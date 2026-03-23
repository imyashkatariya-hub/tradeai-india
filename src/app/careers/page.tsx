'use client';

import PublicPageLayout from '@/components/PublicPageLayout';
import { MapPin, Briefcase, ArrowRight, Heart, Zap, Globe, Coffee } from 'lucide-react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';

const perks = [
  { iconSrc: '/icons/3d/career-ai.png', title: 'Work on AI', desc: 'Build cutting-edge AI tools that impact millions of Indian traders' },
  { iconSrc: '/icons/3d/fta-globe.png', title: 'Remote-First', desc: 'Work from anywhere in India. Flexible hours, async communication' },
  { iconSrc: '/icons/3d/about-community.png', title: 'Health & Wellness', desc: 'Comprehensive health insurance for you and your family' },
  { iconSrc: '/icons/3d/career-culture.png', title: 'Learning Budget', desc: '₹50,000/year for courses, conferences, and skill development' },
];

const openings = [
  {
    title: 'Senior Full-Stack Developer',
    type: 'Full-time',
    location: 'Remote (India)',
    dept: 'Engineering',
    desc: 'Build and scale our Next.js platform. Experience with React, TypeScript, and AI APIs required.',
  },
  {
    title: 'AI/ML Engineer',
    type: 'Full-time',
    location: 'Remote (India)',
    dept: 'AI Team',
    desc: 'Fine-tune and deploy AI models for trade classification, document analysis, and compliance checking.',
  },
  {
    title: 'Trade Domain Expert',
    type: 'Full-time',
    location: 'Mumbai / Remote',
    dept: 'Product',
    desc: 'Bring deep knowledge of Indian import/export regulations. CHA license or 5+ years trade experience preferred.',
  },
  {
    title: 'Product Designer (UI/UX)',
    type: 'Full-time',
    location: 'Remote (India)',
    dept: 'Design',
    desc: 'Design beautiful, intuitive interfaces for complex trade tools. Figma expertise required.',
  },
  {
    title: 'Growth Marketing Manager',
    type: 'Full-time',
    location: 'Remote (India)',
    dept: 'Marketing',
    desc: 'Drive user acquisition and engagement. Experience with B2B SaaS marketing in the Indian market.',
  },
];

export default function CareersPage() {
  return (
    <PublicPageLayout title="Join Our Team" subtitle="Help us democratize international trade for millions of Indian businesses.">
      {/* Mission Statement */}
      <div className="bg-white border border-border-light rounded-2xl shadow-sm rounded-2xl p-8 md:p-10 mb-8 text-center">
        <h2 className="font-heading text-2xl font-bold text-text-primary mb-3">Why TradeAI?</h2>
        <p className="text-text-secondary leading-relaxed max-w-2xl mx-auto">
          India&apos;s trade sector employs over 8 crore people, yet most small businesses lack access to modern tools.
          At TradeAI, you&apos;ll build AI solutions that directly impact livelihoods — from helping a textile exporter in Surat
          find buyers in Europe to ensuring a spice trader in Kerala clears customs without errors.
        </p>
      </div>

      {/* Perks */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-10">
        {perks.map((p, i) => (
          <motion.div
            key={p.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 + i * 0.1 }}
            className="bg-white border border-border-light rounded-2xl shadow-sm rounded-2xl p-6 flex items-start gap-4"
          >
            <div className="w-10 h-10 rounded-xl bg-saffron/10 border border-saffron/20 flex items-center justify-center flex-shrink-0">
              <Image src={p.iconSrc} alt={p.title} width={36} height={36} className="object-contain" />
            </div>
            <div>
              <h3 className="font-heading font-bold text-text-primary mb-1">{p.title}</h3>
              <p className="text-text-secondary text-sm">{p.desc}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Open Positions */}
      <h2 className="font-heading text-2xl font-bold text-text-primary mb-6">Open Positions</h2>
      <div className="space-y-4 mb-10">
        {openings.map((job, i) => (
          <motion.div
            key={job.title}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 + i * 0.08 }}
            className="bg-white border border-border-light rounded-2xl shadow-sm rounded-2xl p-6 hover:border-border-light transition-all cursor-pointer group"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h3 className="font-heading font-bold text-lg text-text-primary group-hover:text-saffron transition-colors">{job.title}</h3>
                <div className="flex flex-wrap items-center gap-3 mt-2">
                  <span className="text-text-secondary text-xs flex items-center gap-1">
                    <Briefcase size={12} /> {job.dept}
                  </span>
                  <span className="text-text-secondary text-xs flex items-center gap-1">
                    <MapPin size={12} /> {job.location}
                  </span>
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-green-brand/10 border border-green-light/20 text-green-light font-medium">
                    {job.type}
                  </span>
                </div>
                <p className="text-text-secondary text-sm mt-2">{job.desc}</p>
              </div>
              <span className="text-saffron text-sm font-medium flex items-center gap-1 group-hover:gap-2 transition-all whitespace-nowrap">
                Apply <ArrowRight size={14} />
              </span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* No Match */}
      <div className="bg-white border border-border-light rounded-2xl shadow-sm rounded-2xl p-8 text-center">
        <h3 className="font-heading font-bold text-lg text-text-primary mb-2">Don&apos;t see your role?</h3>
        <p className="text-text-secondary text-sm mb-4">We&apos;re always looking for talented people. Send us your resume and tell us how you can contribute.</p>
        <Link href="/contact" className="inline-flex items-center gap-2 bg-gray-50 hover:bg-gray-100 text-text-primary px-6 py-2.5 rounded-xl font-medium text-sm border border-border-light transition-all">
          Get in Touch <ArrowRight size={14} />
        </Link>
      </div>
    </PublicPageLayout>
  );
}
