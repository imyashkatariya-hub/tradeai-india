'use client';

import PublicPageLayout from '@/components/PublicPageLayout';
import { Globe, Users, Zap, Shield, Target, Heart } from 'lucide-react';
import { motion } from 'framer-motion';
import Link from 'next/link';

const values = [
  { icon: Target, title: 'Mission-Driven', desc: 'Empowering every Indian trader with AI tools that were previously only available to large corporations.' },
  { icon: Zap, title: 'Innovation First', desc: 'We leverage cutting-edge AI to simplify complex trade regulations and compliance requirements.' },
  { icon: Shield, title: 'Trust & Transparency', desc: 'Every AI result comes with confidence scores, data sources, and timestamps. No black boxes.' },
  { icon: Heart, title: 'Made for India', desc: 'Built with Hindi & English support, INR pricing, and deep understanding of Indian trade regulations.' },
];

const team = [
  { name: 'AI-Powered Platform', role: 'Built with Claude AI', desc: 'Advanced language models trained on trade regulations, customs data, and compliance frameworks.' },
  { name: 'Government Data Sources', role: 'CBIC, DGFT, RBI', desc: 'Real-time data from Indian government sources ensures accuracy and up-to-date compliance.' },
  { name: 'Trade Community', role: '8L+ Indian Traders', desc: 'A growing community of exporters, importers, and CHAs sharing knowledge and opportunities.' },
];

export default function AboutPage() {
  return (
    <PublicPageLayout title="About TradeAI India" subtitle="India's first AI-powered import/export platform — making international trade accessible to every Indian business.">
      {/* Story Section */}
      <div className="glass-card rounded-2xl p-8 md:p-10 mb-8">
        <h2 className="font-heading text-2xl font-bold text-white-off mb-4">Our Story</h2>
        <div className="space-y-4 text-gray-text leading-relaxed">
          <p>
            India is one of the world&apos;s largest trading nations, yet millions of small and medium businesses struggle with
            the complexities of international trade. Wrong HS codes lead to stuck shipments. Manual duty calculations cause
            costly errors. Document mistakes result in customs rejections.
          </p>
          <p>
            <span className="text-saffron font-semibold">TradeAI India</span> was built to solve this. We combine advanced AI with
            deep knowledge of Indian trade regulations to give every trader — from a first-time exporter in Surat to a seasoned
            importer in Mumbai — access to tools that simplify and accelerate international trade.
          </p>
          <p>
            Our platform offers 10 AI-powered tools covering everything from HS code classification to customs duty calculation,
            document verification, buyer/supplier matching, and freight rate prediction — all available in Hindi and English.
          </p>
        </div>
      </div>

      {/* Values */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
        {values.map((v, i) => (
          <motion.div
            key={v.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 + i * 0.1 }}
            className="glass-card rounded-2xl p-6"
          >
            <div className="w-10 h-10 rounded-xl bg-saffron/10 border border-saffron/20 flex items-center justify-center mb-4">
              <v.icon size={20} className="text-saffron" />
            </div>
            <h3 className="font-heading font-bold text-lg text-white-off mb-2">{v.title}</h3>
            <p className="text-gray-text text-sm leading-relaxed">{v.desc}</p>
          </motion.div>
        ))}
      </div>

      {/* What Powers Us */}
      <div className="glass-card rounded-2xl p-8 md:p-10 mb-8">
        <h2 className="font-heading text-2xl font-bold text-white-off mb-6">What Powers TradeAI</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {team.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 + i * 0.1 }}
              className="text-center"
            >
              <div className="w-16 h-16 rounded-2xl bg-blue-brand/10 border border-blue-brand/20 flex items-center justify-center mx-auto mb-3">
                {i === 0 && <Zap size={28} className="text-blue-light" />}
                {i === 1 && <Globe size={28} className="text-blue-light" />}
                {i === 2 && <Users size={28} className="text-blue-light" />}
              </div>
              <h3 className="font-heading font-bold text-white-off mb-1">{t.name}</h3>
              <p className="text-saffron text-xs font-medium mb-2">{t.role}</p>
              <p className="text-gray-text text-sm">{t.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="glass-card rounded-2xl p-8 mb-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[
            { num: '8L+', label: 'Indian Traders' },
            { num: '10', label: 'AI Tools' },
            { num: '200+', label: 'Countries Covered' },
            { num: '30s', label: 'Avg. Response Time' },
          ].map(s => (
            <div key={s.label}>
              <span className="font-heading text-3xl font-extrabold text-saffron block">{s.num}</span>
              <span className="text-gray-text text-sm mt-1 block">{s.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="text-center">
        <Link href="/register" className="inline-flex items-center gap-2 bg-saffron hover:bg-saffron-light text-white px-8 py-3.5 rounded-xl font-semibold transition-all">
          Start Trading Smarter →
        </Link>
      </div>
    </PublicPageLayout>
  );
}
