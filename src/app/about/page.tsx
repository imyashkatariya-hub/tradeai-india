'use client';

import PublicPageLayout from '@/components/PublicPageLayout';
import { Globe, Users, Zap, Shield, Target, Heart, ArrowRight, CheckCircle, Calendar } from 'lucide-react';
import { FadeIn, StaggerContainer, StaggerItem, HoverScale, ScrollReveal } from '@/components/motion';
import Link from 'next/link';
import Image from 'next/image';

const values = [
  { iconSrc: '/icons/3d/about-mission.png', title: 'Mission-Driven', desc: 'Empowering every Indian trader with AI tools that were previously only available to large corporations.' },
  { iconSrc: '/icons/3d/ai-chip.png', title: 'Innovation First', desc: 'We leverage cutting-edge AI to simplify complex trade regulations and compliance requirements.' },
  { iconSrc: '/icons/3d/compliance-shield.png', title: 'Trust & Transparency', desc: 'Every AI result comes with confidence scores, data sources, and timestamps. No black boxes.' },
  { iconSrc: '/icons/3d/about-community.png', title: 'Made for India', desc: 'Built with Hindi & English support, INR pricing, and deep understanding of Indian trade regulations.' },
];

const team = [
  { name: 'Yash Katariya', role: 'Founder & CEO', initials: 'YK', bio: 'Full-stack developer and trade enthusiast building the future of Indian commerce with AI.' },
  { name: 'Priya Sharma', role: 'Trade Compliance Lead', initials: 'PS', bio: 'Ex-customs broker with 8+ years in import/export compliance. Ensures every tool meets CBIC standards.' },
  { name: 'Rajesh Kumar', role: 'AI & Data', initials: 'RK', bio: 'ML engineer focused on trade-specific AI models. Previously at a fintech startup in Bangalore.' },
  { name: 'Anita Desai', role: 'Content & Training', initials: 'AD', bio: 'Trade documentation specialist who writes our glossary, blog posts, and AI training prompts.' },
];

const timeline = [
  { year: '2024 Q1', title: 'Idea Born', desc: 'Identified the gap in AI-powered trade tools for Indian SMEs.' },
  { year: '2024 Q3', title: 'Beta Launch', desc: 'First 5 AI tools launched with 500 beta testers across India.' },
  { year: '2025 Q1', title: 'Full Platform', desc: '10 tools, marketplace, TradeGuide AI, and Hindi support go live.' },
  { year: '2025 Q2', title: '8,000+ Users', desc: 'Crossed 8,000 traders on the platform with 8L+ queries processed.' },
];

const poweredBy = [
  { iconSrc: '/icons/3d/ai-chip.png', name: 'Claude AI', role: 'AI Engine', desc: 'Advanced language models trained on trade regulations, customs data, and compliance frameworks.' },
  { iconSrc: '/icons/3d/fta-globe.png', name: 'Government Data', role: 'CBIC, DGFT, RBI', desc: 'Real-time data from Indian government sources ensures accuracy and up-to-date compliance.' },
  { iconSrc: '/icons/3d/about-team.png', name: 'Trade Community', role: '8,000+ Traders', desc: 'A growing community of exporters, importers, and CHAs sharing knowledge and opportunities.' },
];

export default function AboutPage() {
  return (
    <PublicPageLayout title="About TradeAI India" subtitle="India's first AI-powered import/export platform — making international trade accessible to every Indian business.">
      <div className="max-w-5xl mx-auto px-6 pb-20">
        {/* Story */}
        <FadeIn>
          <div className="bg-white border border-border-light rounded-2xl shadow-sm rounded-2xl p-8 md:p-10 mb-12">
            <span className="text-saffron text-sm font-semibold tracking-wider uppercase">Our Story</span>
            <h2 className="font-heading text-2xl font-bold text-text-primary mt-2 mb-4">Built by Traders, for Traders</h2>
            <div className="space-y-4 text-text-secondary leading-relaxed text-sm md:text-base">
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
            </div>
          </div>
        </FadeIn>

        {/* Values */}
        <FadeIn className="text-center mb-8">
          <h2 className="font-heading text-3xl font-extrabold text-text-primary">Our Values</h2>
        </FadeIn>
        <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-16" staggerDelay={0.1}>
          {values.map((v) => (
            <StaggerItem key={v.title}>
              <HoverScale>
                <div className="bg-white border border-border-light rounded-2xl shadow-sm rounded-2xl p-6 h-full">
                  <div className="w-10 h-10 rounded-xl bg-saffron/10 border border-saffron/20 flex items-center justify-center mb-4">
                    <Image src={v.iconSrc} alt={v.title} width={40} height={40} className="object-contain" />
                  </div>
                  <h3 className="font-heading font-bold text-lg text-text-primary mb-2">{v.title}</h3>
                  <p className="text-text-secondary text-sm leading-relaxed">{v.desc}</p>
                </div>
              </HoverScale>
            </StaggerItem>
          ))}
        </StaggerContainer>

        {/* Team */}
        <FadeIn className="text-center mb-8">
          <h2 className="font-heading text-3xl font-extrabold text-text-primary">Meet the Team</h2>
          <p className="text-text-secondary mt-3">The people behind TradeAI India.</p>
        </FadeIn>
        <StaggerContainer className="grid grid-cols-2 md:grid-cols-4 gap-5 mb-16" staggerDelay={0.1}>
          {team.map((member) => (
            <StaggerItem key={member.name}>
              <div className="bg-white border border-border-light rounded-2xl shadow-sm rounded-xl p-5 text-center h-full">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-saffron to-saffron-light flex items-center justify-center mx-auto mb-3 text-white font-bold text-lg">
                  {member.initials}
                </div>
                <h3 className="font-heading font-bold text-text-primary text-sm">{member.name}</h3>
                <p className="text-saffron text-xs font-medium mb-2">{member.role}</p>
                <p className="text-text-secondary text-xs leading-relaxed">{member.bio}</p>
              </div>
            </StaggerItem>
          ))}
        </StaggerContainer>

        {/* Timeline */}
        <FadeIn className="text-center mb-8">
          <h2 className="font-heading text-3xl font-extrabold text-text-primary">Our Journey</h2>
        </FadeIn>
        <div className="relative mb-16">
          <div className="absolute left-6 md:left-1/2 top-0 bottom-0 w-px bg-gray-100" />
          <div className="space-y-8">
            {timeline.map((item, i) => (
              <ScrollReveal key={item.year} delay={i * 0.1}>
                <div className={`flex items-start gap-6 ${i % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'}`}>
                  <div className={`flex-1 ${i % 2 === 0 ? 'md:text-right' : ''} hidden md:block`} />
                  <div className="w-12 h-12 rounded-full bg-saffron/10 border border-saffron/30 flex items-center justify-center flex-shrink-0 z-10 relative">
                    <Calendar size={18} className="text-saffron" />
                  </div>
                  <div className="flex-1">
                    <span className="text-saffron text-xs font-bold">{item.year}</span>
                    <h3 className="font-heading font-bold text-text-primary mt-1">{item.title}</h3>
                    <p className="text-text-secondary text-sm mt-1">{item.desc}</p>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>

        {/* Powered By */}
        <FadeIn className="mb-12">
          <div className="bg-white border border-border-light rounded-2xl shadow-sm rounded-2xl p-8 md:p-10">
            <h2 className="font-heading text-2xl font-bold text-text-primary mb-6 text-center">What Powers TradeAI</h2>
            <div className="grid md:grid-cols-3 gap-6">
              {poweredBy.map((item) => (
                <div key={item.name} className="text-center">
                  <div className="w-14 h-14 rounded-2xl bg-blue-brand/10 border border-blue-brand/20 flex items-center justify-center mx-auto mb-3">
                    <Image src={item.iconSrc} alt={item.name} width={40} height={40} className="object-contain" />
                  </div>
                  <h3 className="font-heading font-bold text-text-primary mb-1">{item.name}</h3>
                  <p className="text-saffron text-xs font-medium mb-2">{item.role}</p>
                  <p className="text-text-secondary text-sm">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </FadeIn>

        {/* Stats */}
        <ScrollReveal>
          <div className="bg-white border border-border-light rounded-2xl shadow-sm rounded-2xl p-8 mb-12">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
              {[
                { num: '8,000+', label: 'Indian Traders' },
                { num: '10', label: 'AI Tools' },
                { num: '200+', label: 'Countries Covered' },
                { num: '<30s', label: 'Avg. Response Time' },
              ].map(s => (
                <div key={s.label}>
                  <span className="font-heading text-3xl font-extrabold text-saffron block">{s.num}</span>
                  <span className="text-text-secondary text-sm mt-1 block">{s.label}</span>
                </div>
              ))}
            </div>
          </div>
        </ScrollReveal>

        {/* CTAs */}
        <div className="flex flex-col md:flex-row gap-4 justify-center">
          <Link href="/register" className="inline-flex items-center justify-center gap-2 bg-saffron hover:bg-saffron-light text-white px-8 py-3.5 rounded-xl font-semibold transition-all btn-glow">
            Start Trading Smarter <ArrowRight size={18} />
          </Link>
          <Link href="/careers" className="inline-flex items-center justify-center gap-2 bg-gray-50 text-text-primary px-8 py-3.5 rounded-xl font-medium border border-border-light hover:bg-gray-100 transition-all">
            Join Our Team <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </PublicPageLayout>
  );
}
