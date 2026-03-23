'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import { FadeIn, StaggerContainer, StaggerItem, HoverScale, ScrollReveal, Accordion } from '@/components/motion';
import { ArrowRight, CheckCircle, ChevronRight } from 'lucide-react';
import type { ToolDetail } from '@/lib/tool-details';

// Map every public-page slug to its dashboard tool path.
// Public pages live at /tool/<slug>, dashboard pages at /tools/<toolId>.
// This mapping ensures "Try Now" always navigates to the correct dashboard route.
const SLUG_TO_DASHBOARD: Record<string, string> = {
  'hs-code-classifier':    '/tools/hs-code',
  'duty-calculator':       '/tools/duty-calculator',
  'document-checker':      '/tools/document-checker',
  'landed-cost-calculator':'/tools/landed-cost',
  'buyer-finder':          '/tools/buyer-finder',
  'sanctions-checker':     '/tools/sanctions-checker',
  'freight-predictor':     '/tools/freight-predictor',
  'packaging-compliance':  '/tools/packaging-compliance',
  'trade-intelligence':    '/tools/trade-intelligence',
  'trade-finance':         '/tools/trade-finance',
  'trade-intelligence-pro':'/tools/trade-intelligence-pro',
  'smart-doc-processor':   '/tools/smart-doc-processor',
  'icegate-dgft':          '/tools/icegate-dgft',
  'compliance-dashboard':  '/tools/compliance-dashboard',
  'supply-chain':          '/tools/supply-chain',
};

function getDashboardPath(slug: string): string {
  return SLUG_TO_DASHBOARD[slug] || `/tools/${slug}`;
}

interface ToolDetailLayoutProps {
  tool: ToolDetail;
  IconComponent: React.ComponentType<{ size?: number; className?: string }>;
  featureIcons: Record<string, React.ComponentType<{ size?: number; className?: string }>>;
  icon3dSrc?: string;
}

export default function ToolDetailLayout({ tool, IconComponent, featureIcons, icon3dSrc }: ToolDetailLayoutProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const dashboardPath = getDashboardPath(tool.slug);

  const colorMap: Record<string, string> = {
    'saffron': 'from-saffron to-saffron-light',
    'blue-brand': 'from-blue-brand to-blue-light',
    'green-light': 'from-green-brand to-green-light',
  };
  const gradient = colorMap[tool.color] || 'from-saffron to-saffron-light';

  return (
    <div className="min-w-0">
      {/* Hero */}
      <section className="section-padding pt-28 md:pt-32">
        <div className="container-narrow text-center">
          <FadeIn>
            <Link href="/#tools" className="inline-flex items-center gap-1 text-text-secondary text-sm hover:text-teal transition-colors mb-6">
              ← Back to All Tools
            </Link>
          </FadeIn>

          <FadeIn delay={0.1}>
            {icon3dSrc ? (
              <Image src={icon3dSrc} alt={tool.title} width={80} height={80} className="mx-auto mb-6 icon-3d object-contain" />
            ) : (
              <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center shadow-lg mx-auto mb-6`}>
                <IconComponent size={28} className="text-white" />
              </div>
            )}
          </FadeIn>

          <FadeIn delay={0.2}>
            <h1 className="font-heading text-4xl md:text-5xl lg:text-6xl font-extrabold text-text-primary mb-4">{tool.title}</h1>
          </FadeIn>

          <FadeIn delay={0.3}>
            <p className="text-text-secondary text-lg md:text-xl max-w-2xl mx-auto mb-8">{tool.subtitle}</p>
          </FadeIn>

          <FadeIn delay={0.4}>
            <div className="flex gap-4 justify-center flex-wrap">
              <Link href={dashboardPath} className="bg-gradient-to-br from-saffron to-saffron-light text-white px-8 py-3.5 rounded-xl font-semibold shadow-lg shadow-saffron/30 hover:shadow-xl transition-all flex items-center gap-2 btn-glow">
                Try Now <ArrowRight size={18} />
              </Link>
              <Link href="/pricing" className="bg-gray-100 text-text-primary px-8 py-3.5 rounded-xl font-medium border border-border-light hover:border-gray-300 hover:bg-gray-200 transition-all">
                See Pricing
              </Link>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* Problem Statement */}
      <section className="section-padding bg-gray-50">
        <div className="max-w-3xl mx-auto">
          <FadeIn>
            <div className="dash-card rounded-2xl p-8 md:p-10 border-0 gradient-border">
              <span className="text-saffron text-sm font-semibold tracking-wider uppercase">The Problem</span>
              <h2 className="font-heading text-2xl md:text-3xl font-bold text-text-primary mt-3 mb-4">{tool.problem.headline}</h2>
              <p className="text-text-secondary leading-relaxed">{tool.problem.description}</p>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* How It Works */}
      <section className="section-padding">
        <div className="container-narrow">
          <FadeIn className="text-center mb-14">
            <span className="text-blue-light text-sm font-semibold tracking-wider uppercase">Simple Process</span>
            <h2 className="font-heading text-3xl md:text-4xl font-extrabold mt-3 text-text-primary">How It Works</h2>
          </FadeIn>

          <StaggerContainer className="grid grid-cols-1 md:grid-cols-3 gap-8" staggerDelay={0.15}>
            {tool.howItWorks.map((step, i) => (
              <StaggerItem key={i}>
                <div className="text-center">
                  <div className="w-12 h-12 rounded-full bg-saffron/10 border border-saffron/20 flex items-center justify-center mx-auto mb-4">
                    <span className="text-saffron font-heading font-bold text-lg">{i + 1}</span>
                  </div>
                  <h3 className="font-heading font-bold text-lg text-text-primary mb-2">{step.step}</h3>
                  <p className="text-text-secondary text-sm">{step.description}</p>
                  {i < tool.howItWorks.length - 1 && (
                    <ChevronRight size={20} className="text-text-secondary/30 mx-auto mt-4 hidden md:block rotate-0" />
                  )}
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* Key Features */}
      <section className="section-padding bg-gray-50">
        <div className="container-narrow">
          <FadeIn className="text-center mb-14">
            <span className="text-green-light text-sm font-semibold tracking-wider uppercase">Capabilities</span>
            <h2 className="font-heading text-3xl md:text-4xl font-extrabold mt-3 text-text-primary">Key Features</h2>
          </FadeIn>

          <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5" staggerDelay={0.08}>
            {tool.features.map((feature, i) => {
              const FIcon = featureIcons[feature.icon] || CheckCircle;
              return (
                <StaggerItem key={i}>
                  <HoverScale>
                    <div className="dash-card rounded-xl p-5 h-full">
                      <FIcon size={20} className="text-saffron mb-3" />
                      <h3 className="font-heading font-bold text-text-primary mb-2 text-sm">{feature.title}</h3>
                      <p className="text-text-secondary text-xs leading-relaxed">{feature.description}</p>
                    </div>
                  </HoverScale>
                </StaggerItem>
              );
            })}
          </StaggerContainer>
        </div>
      </section>

      {/* Demo Preview */}
      <section className="section-padding">
        <div className="max-w-3xl mx-auto">
          <FadeIn className="text-center mb-10">
            <span className="text-gold text-sm font-semibold tracking-wider uppercase">Preview</span>
            <h2 className="font-heading text-3xl md:text-4xl font-extrabold mt-3 text-text-primary">Sample Analysis</h2>
          </FadeIn>

          <ScrollReveal>
            <div className="dash-card rounded-2xl p-6 md:p-8">
              <div className="mb-4">
                <span className="text-xs text-text-secondary uppercase tracking-wider">Sample Input</span>
                <p className="text-text-primary text-sm mt-1 bg-gray-50 rounded-lg p-3 border border-border-light">{tool.demoQuery}</p>
              </div>
              <div>
                <span className="text-xs text-text-secondary uppercase tracking-wider">AI Result Preview</span>
                <p className="text-green-light text-sm mt-1 bg-green-light/5 rounded-lg p-3 border border-green-light/10">{tool.demoResult}</p>
              </div>
              <Link href={dashboardPath} className="inline-flex items-center gap-2 text-saffron text-sm font-medium mt-4 hover:underline">
                Try with your own data <ArrowRight size={14} />
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* FAQ */}
      {tool.faqs.length > 0 && (
        <section className="section-padding bg-gray-50">
          <div className="max-w-3xl mx-auto">
            <FadeIn className="text-center mb-10">
              <h2 className="font-heading text-3xl md:text-4xl font-extrabold text-text-primary">Frequently Asked Questions</h2>
            </FadeIn>

            <div className="space-y-3">
              {tool.faqs.map((faq, i) => (
                <ScrollReveal key={i} delay={i * 0.05}>
                  <Accordion
                    question={faq.question}
                    answer={faq.answer}
                    isOpen={openFaq === i}
                    onToggle={() => setOpenFaq(openFaq === i ? null : i)}
                  />
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="section-padding">
        <FadeIn>
          <div className="max-w-3xl mx-auto text-center gradient-border rounded-3xl p-12" style={{ background: 'linear-gradient(135deg, rgba(255,111,0,0.1), rgba(26,94,255,0.1))' }}>
            <h2 className="font-heading text-3xl md:text-4xl font-extrabold text-text-primary">
              Start Using {tool.title}
            </h2>
            <p className="text-text-secondary mt-4 mb-8">
              Free plan includes 10 queries/month. No credit card required.
            </p>
            <Link href={dashboardPath} className="inline-flex items-center gap-2 bg-gradient-to-br from-saffron to-saffron-light text-white px-10 py-4 rounded-xl font-semibold text-lg shadow-lg shadow-saffron/35 transition-all btn-glow">
              Try Now Free <ArrowRight size={20} />
            </Link>
          </div>
        </FadeIn>
      </section>
    </div>
  );
}
