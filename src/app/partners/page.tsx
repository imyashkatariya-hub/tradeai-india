'use client';

import PublicPageLayout from '@/components/PublicPageLayout';
import { FadeIn, StaggerContainer, StaggerItem, HoverScale, ScrollReveal } from '@/components/motion';
import { Users, Truck, BookOpen, CheckCircle, ArrowRight, Gift, Headphones, Code, BarChart3, Mail } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

const partnerTypes = [
  {
    iconSrc: '/icons/3d/partner-cha.png',
    title: 'CHAs & Customs Brokers',
    desc: 'Offer your clients AI-powered HS code classification and duty calculation. Earn revenue on every referral.',
    benefits: ['₹500 per referral signup', 'Co-branded tools', 'Bulk query pricing'],
  },
  {
    iconSrc: '/icons/3d/partner-freight.png',
    title: 'Freight Forwarders',
    desc: 'Integrate TradeAI\'s freight prediction and packaging compliance tools directly into your workflow.',
    benefits: ['API integration access', 'White-label reports', 'Volume discounts'],
  },
  {
    iconSrc: '/icons/3d/partner-knowledge.png',
    title: 'Trade Consultants',
    desc: 'Use TradeAI as your AI backbone. Offer premium services with AI-verified accuracy to your consulting clients.',
    benefits: ['White-label option', 'Custom branding', 'Priority queue'],
  },
];

const benefits = [
  { icon: Gift, title: 'Revenue Share', desc: 'Earn on every client you bring. Recurring commission structure.' },
  { icon: BarChart3, title: 'Co-Marketing', desc: 'Joint webinars, blog features, and case studies to grow together.' },
  { icon: Headphones, title: 'Priority Support', desc: 'Dedicated partner manager and priority response on all queries.' },
  { icon: Code, title: 'API Access', desc: 'Full API access for custom integrations and workflow automation.' },
];

const steps = [
  { num: '1', title: 'Apply', desc: 'Fill out the partner application form. We review within 48 hours.' },
  { num: '2', title: 'Onboard', desc: 'Get access to partner dashboard, co-branded materials, and API keys.' },
  { num: '3', title: 'Earn', desc: 'Start referring clients and earning commissions from day one.' },
];

export default function PartnersPage() {
  return (
    <PublicPageLayout title="Partner Program" subtitle="Grow your business with TradeAI. Earn revenue while helping your clients trade smarter.">
      <div className="max-w-5xl mx-auto px-6 pb-20">
        {/* Partner Types */}
        <StaggerContainer className="grid md:grid-cols-3 gap-6 mb-20" staggerDelay={0.1}>
          {partnerTypes.map((type) => (
            <StaggerItem key={type.title}>
              <HoverScale>
                <div className="bg-white border border-border-light rounded-2xl shadow-sm rounded-2xl p-6 h-full">
                  <Image src={type.iconSrc} alt={type.title} width={40} height={40} className="object-contain mb-4" />
                  <h3 className="font-heading font-bold text-lg text-text-primary mb-2">{type.title}</h3>
                  <p className="text-text-secondary text-sm mb-4 leading-relaxed">{type.desc}</p>
                  <ul className="space-y-2">
                    {type.benefits.map((b) => (
                      <li key={b} className="flex items-center gap-2 text-sm text-text-secondary">
                        <CheckCircle size={14} className="text-green-light flex-shrink-0" />
                        {b}
                      </li>
                    ))}
                  </ul>
                </div>
              </HoverScale>
            </StaggerItem>
          ))}
        </StaggerContainer>

        {/* Benefits */}
        <FadeIn className="text-center mb-10">
          <h2 className="font-heading text-3xl font-extrabold text-text-primary">Why Partner with Us?</h2>
        </FadeIn>
        <StaggerContainer className="grid grid-cols-2 md:grid-cols-4 gap-5 mb-20" staggerDelay={0.08}>
          {benefits.map((b) => (
            <StaggerItem key={b.title}>
              <div className="bg-white border border-border-light rounded-2xl shadow-sm rounded-xl p-5 text-center h-full">
                <b.icon size={24} className="text-blue-light mx-auto mb-3" />
                <h3 className="font-heading font-bold text-text-primary text-sm mb-1">{b.title}</h3>
                <p className="text-text-secondary text-xs">{b.desc}</p>
              </div>
            </StaggerItem>
          ))}
        </StaggerContainer>

        {/* How It Works */}
        <FadeIn className="text-center mb-10">
          <h2 className="font-heading text-3xl font-extrabold text-text-primary">How It Works</h2>
        </FadeIn>
        <div className="flex flex-col md:flex-row items-center gap-8 mb-20">
          {steps.map((step, i) => (
            <ScrollReveal key={step.num} delay={i * 0.1}>
              <div className="text-center flex-1">
                <div className="w-14 h-14 rounded-full bg-saffron/10 border border-saffron/20 flex items-center justify-center mx-auto mb-4">
                  <span className="text-saffron font-heading font-bold text-xl">{step.num}</span>
                </div>
                <h3 className="font-heading font-bold text-lg text-text-primary mb-2">{step.title}</h3>
                <p className="text-text-secondary text-sm">{step.desc}</p>
              </div>
            </ScrollReveal>
          ))}
        </div>

        {/* CTA */}
        <ScrollReveal>
          <div className="text-center bg-white border border-border-light rounded-2xl shadow-sm rounded-2xl p-10 gradient-border border-0">
            <Mail size={32} className="text-saffron mx-auto mb-4" />
            <h3 className="font-heading text-2xl font-bold text-text-primary mb-3">Ready to Partner?</h3>
            <p className="text-text-secondary mb-6 max-w-md mx-auto">Apply today and start earning within 48 hours. Our partner team will reach out with everything you need.</p>
            <Link href="/contact" className="inline-flex items-center gap-2 bg-gradient-to-br from-saffron to-saffron-light text-white px-8 py-3.5 rounded-xl font-semibold shadow-lg shadow-saffron/30 transition-all btn-glow">
              Apply Now <ArrowRight size={18} />
            </Link>
          </div>
        </ScrollReveal>
      </div>
    </PublicPageLayout>
  );
}
