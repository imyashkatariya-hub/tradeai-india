'use client';

import PublicPageLayout from '@/components/PublicPageLayout';
import { FadeIn, StaggerContainer, StaggerItem, HoverScale, ScrollReveal } from '@/components/motion';
import { Shield, Lock, Eye, Server, FileCheck, RefreshCw, CheckCircle, ArrowRight, Mail } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

const securityFeatures = [
  { iconSrc: '/icons/3d/trust-lock.png', title: '256-bit AES Encryption', desc: 'All data encrypted in transit (TLS 1.3) and at rest using bank-grade AES-256 encryption. Your trade data is protected at every stage.' },
  { iconSrc: '/icons/3d/compliance-shield.png', title: 'DPDPA Compliant', desc: 'Full compliance with India\'s Digital Personal Data Protection Act 2023. We follow data minimization, purpose limitation, and consent-based processing.' },
  { iconSrc: '/icons/3d/trust-privacy.png', title: 'No Data Stored', desc: 'AI queries are processed in real-time and deleted immediately after results are returned. We never store your product descriptions, HS codes, or trade calculations.' },
  { iconSrc: '/icons/3d/trust-server.png', title: 'SOC-2 Aligned', desc: 'Our infrastructure follows SOC-2 Type II aligned practices for security, availability, and confidentiality. Regular penetration testing and security audits.' },
  { iconSrc: '/icons/3d/document-folder.png', title: 'HTTPS Everywhere', desc: 'Every connection to TradeAI uses HTTPS with TLS 1.3. HSTS headers prevent downgrade attacks. Certificate pinning on all API endpoints.' },
  { iconSrc: '/icons/3d/compliance-shield.png', title: 'Regular Security Audits', desc: 'Quarterly security assessments, automated vulnerability scanning, and dependency monitoring ensure our platform stays ahead of threats.' },
];

const dataHandling = [
  { label: 'What we collect', items: ['Account info (name, email, company)', 'Usage metrics (query counts, login times)', 'GSTIN/IEC for verification (optional)'] },
  { label: 'What we DON\'T collect', items: ['Your AI query content or trade data', 'Browser fingerprints or tracking cookies', 'Payment card details (handled by payment provider)'] },
  { label: 'Data retention', items: ['Account data: kept while account is active', 'AI queries: deleted immediately after processing', 'Usage logs: retained for 90 days, then purged'] },
];

export default function TrustPage() {
  return (
    <PublicPageLayout title="Trust & Security" subtitle="Your data security is our top priority. Here's how we protect your trade information.">
      <div className="max-w-5xl mx-auto px-6 pb-20">
        {/* Security Features Grid */}
        <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-20" staggerDelay={0.08}>
          {securityFeatures.map((feature) => (
            <StaggerItem key={feature.title}>
              <HoverScale>
                <div className="bg-white border border-border-light rounded-2xl shadow-sm rounded-xl p-6 h-full">
                  <Image src={feature.iconSrc} alt={feature.title} width={36} height={36} className="object-contain mb-4" />
                  <h3 className="font-heading font-bold text-text-primary mb-2">{feature.title}</h3>
                  <p className="text-text-secondary text-sm leading-relaxed">{feature.desc}</p>
                </div>
              </HoverScale>
            </StaggerItem>
          ))}
        </StaggerContainer>

        {/* Data Handling */}
        <FadeIn className="mb-20">
          <div className="text-center mb-10">
            <h2 className="font-heading text-3xl font-extrabold text-text-primary">How We Handle Your Data</h2>
            <p className="text-text-secondary mt-3">Complete transparency about what we collect and what we don&apos;t.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {dataHandling.map((section) => (
              <ScrollReveal key={section.label}>
                <div className="bg-white border border-border-light rounded-2xl shadow-sm rounded-xl p-6 h-full">
                  <h3 className="font-heading font-bold text-text-primary mb-4 text-sm uppercase tracking-wider">{section.label}</h3>
                  <ul className="space-y-3">
                    {section.items.map((item) => (
                      <li key={item} className="flex items-start gap-2 text-sm text-text-secondary">
                        <CheckCircle size={14} className="text-green-light mt-0.5 flex-shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </FadeIn>

        {/* AI Transparency */}
        <ScrollReveal>
          <div className="bg-white border border-border-light rounded-2xl shadow-sm rounded-2xl p-8 md:p-10 mb-20 gradient-border border-0">
            <h2 className="font-heading text-2xl font-bold text-text-primary mb-4">AI Transparency</h2>
            <div className="space-y-4 text-text-secondary text-sm leading-relaxed">
              <p>TradeAI uses <strong className="text-text-primary">Anthropic&apos;s Claude AI</strong> to power all 10 tools. Here&apos;s what you should know:</p>
              <ul className="space-y-3">
                <li className="flex items-start gap-3">
                  <CheckCircle size={16} className="text-green-light mt-0.5 flex-shrink-0" />
                  <span><strong className="text-text-primary">No training on your data</strong> — Claude does not use your inputs to train its models. Your trade queries remain private.</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle size={16} className="text-green-light mt-0.5 flex-shrink-0" />
                  <span><strong className="text-text-primary">Real-time processing only</strong> — Queries are sent to the AI, processed, and the connection is closed. No data lingers.</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle size={16} className="text-green-light mt-0.5 flex-shrink-0" />
                  <span><strong className="text-text-primary">Confidence scoring</strong> — Every AI result includes a confidence level (HIGH/MEDIUM/LOW) and data source attribution.</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle size={16} className="text-green-light mt-0.5 flex-shrink-0" />
                  <span><strong className="text-text-primary">Live data injection</strong> — Exchange rates and regulatory data are injected in real-time, not from AI training data.</span>
                </li>
              </ul>
            </div>
          </div>
        </ScrollReveal>

        {/* Trust Badges */}
        <FadeIn className="mb-20">
          <h2 className="font-heading text-2xl font-bold text-text-primary text-center mb-8">Compliance & Standards</h2>
          <div className="flex flex-wrap justify-center gap-4">
            {[
              'DPDPA 2023 Compliant',
              '256-bit AES Encryption',
              'SOC-2 Aligned',
              'HTTPS / TLS 1.3',
              'CBIC Official Data',
              'ISO 27001 Practices',
            ].map((badge) => (
              <div key={badge} className="trust-badge">
                <Shield size={14} />
                {badge}
              </div>
            ))}
          </div>
        </FadeIn>

        {/* Contact */}
        <ScrollReveal>
          <div className="text-center bg-white border border-border-light rounded-2xl shadow-sm rounded-2xl p-8">
            <Mail size={28} className="text-blue-light mx-auto mb-4" />
            <h3 className="font-heading text-xl font-bold text-text-primary mb-2">Security Concerns?</h3>
            <p className="text-text-secondary text-sm mb-6">Report vulnerabilities or ask questions about our security practices.</p>
            <Link href="/contact" className="inline-flex items-center gap-2 bg-saffron hover:bg-saffron-light text-white px-6 py-3 rounded-xl font-semibold transition-all btn-glow">
              Contact Security Team <ArrowRight size={16} />
            </Link>
          </div>
        </ScrollReveal>
      </div>
    </PublicPageLayout>
  );
}
