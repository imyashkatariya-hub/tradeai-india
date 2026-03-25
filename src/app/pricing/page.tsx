'use client';

import PublicPageLayout from '@/components/PublicPageLayout';
import { CheckCircle, Star, X, ArrowRight } from 'lucide-react';
import { FadeIn, StaggerContainer, StaggerItem, HoverScale, ScrollReveal, Accordion } from '@/components/motion';
import { TrustLogosBar } from '@/components/TrustBar';
import { DataSourceBadge } from '@/components/trust';
import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';

const plans = [
  {
    name: 'Free',
    price: '₹0',
    period: 'forever',
    desc: 'Perfect for exploring AI trade tools',
    recommended: 'New traders exploring AI',
    features: ['8 AI tools (query-limited)', '10 tool queries per 15 days', '10 TradeGuide chats per 15 days', 'PDF report exports', 'No credit card required'],
    cta: 'Start Free',
    popular: false,
  },
  {
    name: 'Starter',
    price: '₹999',
    period: '/month',
    desc: 'For regular traders who need reliable tools',
    recommended: 'Active traders with regular shipments',
    features: ['Unlimited queries on 8 free tools', 'Buyer/Supplier Finder', 'Trade Finance tools', 'Document Generator', '50 TradeGuide chats/month', 'Email support', 'PDF exports'],
    cta: 'Get Started',
    popular: false,
  },
  {
    name: 'Pro',
    price: '₹2,999',
    period: '/month',
    desc: 'For serious traders scaling their business',
    recommended: 'Growing businesses with 10+ shipments/month',
    features: ['Everything in Starter', 'All 18 tools unlocked', 'Unlimited TradeGuide', 'Trade Intel Pro', 'Compliance Dashboard', 'Priority support', 'API access'],
    cta: 'Go Pro',
    popular: true,
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    period: '',
    desc: 'For large teams and organizations',
    recommended: 'Companies with 50+ shipments/month',
    features: ['Everything in Pro', 'White-label reports', 'Dedicated account manager', 'Custom integrations', 'SLA guarantee', 'Bulk processing', 'On-premise option'],
    cta: 'Contact Sales',
    popular: false,
  },
];

const comparisonFeatures = [
  { feature: 'Tool Queries', free: '10/15 days', starter: 'Unlimited', pro: 'Unlimited', enterprise: 'Unlimited' },
  { feature: 'TradeGuide Chats', free: '10/15 days', starter: '50/month', pro: 'Unlimited', enterprise: 'Unlimited' },
  { feature: 'HS Code Classifier', free: true, starter: true, pro: true, enterprise: true },
  { feature: 'Duty Calculator', free: true, starter: true, pro: true, enterprise: true },
  { feature: 'Document Checker', free: true, starter: true, pro: true, enterprise: true },
  { feature: 'Landed Cost Calculator', free: true, starter: true, pro: true, enterprise: true },
  { feature: 'Sanctions Checker', free: true, starter: true, pro: true, enterprise: true },
  { feature: 'Freight Predictor', free: true, starter: true, pro: true, enterprise: true },
  { feature: 'Packaging Compliance', free: true, starter: true, pro: true, enterprise: true },
  { feature: 'Trade Intelligence', free: true, starter: true, pro: true, enterprise: true },
  { feature: 'Buyer/Supplier Finder', free: false, starter: true, pro: true, enterprise: true },
  { feature: 'Trade Finance', free: false, starter: true, pro: true, enterprise: true },
  { feature: 'Document Generator', free: false, starter: true, pro: true, enterprise: true },
  { feature: 'Customs Assistant', free: false, starter: true, pro: true, enterprise: true },
  { feature: 'FTA Benefit Finder', free: false, starter: true, pro: true, enterprise: true },
  { feature: 'Trade Intel Pro', free: false, starter: false, pro: true, enterprise: true },
  { feature: 'Smart Doc Processor', free: false, starter: false, pro: true, enterprise: true },
  { feature: 'ICEGATE & DGFT Hub', free: false, starter: false, pro: true, enterprise: true },
  { feature: 'Compliance Dashboard', free: false, starter: false, pro: true, enterprise: true },
  { feature: 'Supply Chain Optimizer', free: false, starter: false, pro: true, enterprise: true },
  { feature: 'PDF Reports', free: true, starter: true, pro: true, enterprise: true },
  { feature: 'API Access', free: false, starter: false, pro: true, enterprise: true },
  { feature: 'White-label Reports', free: false, starter: false, pro: false, enterprise: true },
  { feature: 'Dedicated Manager', free: false, starter: false, pro: false, enterprise: true },
  { feature: 'Hindi Support', free: true, starter: true, pro: true, enterprise: true },
  { feature: 'Support Level', free: 'Community', starter: 'Email', pro: 'Priority', enterprise: 'Dedicated' },
];

const faqs = [
  { q: 'Can I switch plans anytime?', a: 'Yes! You can upgrade or downgrade your plan at any time. Changes take effect immediately and billing is prorated.' },
  { q: 'What payment methods do you accept?', a: 'We accept UPI, credit/debit cards, net banking, and wire transfers. All payments are processed securely through Razorpay.' },
  { q: 'Is there a free trial for paid plans?', a: 'Yes, all paid plans come with a 7-day free trial. No credit card required to start. Cancel anytime during the trial.' },
  { q: 'What happens when I exceed my query limit?', a: 'On the Free plan, you\'ll see a prompt to upgrade. Your existing data and results remain accessible. You can always upgrade instantly.' },
  { q: 'Do you offer discounts for annual billing?', a: 'Yes! Annual plans get 2 months free — that\'s approximately 16% savings. Contact us for team and enterprise pricing.' },
  { q: 'Can I get a refund?', a: 'We offer a 7-day money-back guarantee on all paid plans. If you\'re not satisfied, we\'ll refund your payment. See our Refund Policy for details.' },
];

export default function PricingPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [showComparison, setShowComparison] = useState(false);

  return (
    <PublicPageLayout title="Simple, Transparent Pricing" subtitle="Start free, scale as you grow. No hidden fees. Cancel anytime.">
      <div className="max-w-6xl mx-auto px-6 pb-20">
        {/* Value statement */}
        <div className="max-w-2xl mx-auto mt-8 rounded-2xl p-6 bg-gradient-to-r from-saffron/5 to-orange-500/5 border border-saffron/20">
          <p className="font-heading font-bold text-lg text-text-primary mb-3">💎 What Makes TradeAI India Worth It?</p>
          <p className="text-sm text-text-secondary mb-3">Other platforms give you opinions. We give you United Nations verified facts.</p>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <span className="flex items-center gap-1.5 text-green-700 dark:text-green-400"><span className="text-green-600">✓</span> UN Comtrade official trade data</span>
            <span className="flex items-center gap-1.5 text-green-700 dark:text-green-400"><span className="text-green-600">✓</span> Indian government API integrations</span>
            <span className="flex items-center gap-1.5 text-green-700 dark:text-green-400"><span className="text-green-600">✓</span> Real customs declaration data</span>
            <span className="flex items-center gap-1.5 text-green-700 dark:text-green-400"><span className="text-green-600">✓</span> Same data used by World Bank & IMF</span>
          </div>
        </div>
        {/* Plans Grid */}
        <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-10" staggerDelay={0.1}>
          {plans.map((plan) => (
            <StaggerItem key={plan.name}>
              <HoverScale scale={1.03}>
                <div className={`relative rounded-2xl p-6 border transition-all h-full ${
                  plan.popular
                    ? 'bg-saffron/10 border-saffron/30 shadow-lg shadow-saffron/10'
                    : 'bg-white border border-border-light rounded-2xl shadow-sm'
                }`}>
                  {plan.popular && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-saffron to-saffron-light text-white text-xs font-semibold px-3 py-1 rounded-full flex items-center gap-1 shadow-md">
                      <Image src="/icons/3d/pricing-star.png" alt="Popular" width={32} height={32} className="object-contain" /> Most Popular
                    </div>
                  )}
                  <h3 className="font-heading font-bold text-xl text-text-primary">{plan.name}</h3>
                  <p className="text-text-secondary text-xs mt-1 mb-1">{plan.desc}</p>
                  <p className="text-blue-light text-xs mb-3">{plan.recommended}</p>
                  <div className="mb-5">
                    <span className="font-heading text-4xl font-extrabold text-text-primary">{plan.price}</span>
                    <span className="text-text-secondary text-sm">{plan.period}</span>
                  </div>
                  <ul className="space-y-2.5 mb-6">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-center gap-2 text-sm text-text-secondary">
                        <CheckCircle size={14} className="text-green-light flex-shrink-0" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-800">
                    <span className="text-[11px] text-text-secondary">
                      {plan.name === 'Free' && '📊 Preview trade data • Top 3 results'}
                      {plan.name === 'Starter' && '📊 Full tool access • 50 chats/month'}
                      {plan.name === 'Pro' && '📊 Full UN Comtrade access • 2019-2023'}
                      {plan.name === 'Enterprise' && '📊 Complete UN Comtrade • From 2010 + Priority updates'}
                    </span>
                  </div>
                  <Link href={plan.name === 'Enterprise' ? '/contact' : '/register'} className={`block text-center py-2.5 rounded-xl font-semibold text-sm transition-all ${
                    plan.popular
                      ? 'bg-saffron hover:bg-saffron-light text-white shadow-lg shadow-saffron/20'
                      : 'bg-gray-50 hover:bg-gray-100 text-text-primary border border-border-light'
                  }`}>
                    {plan.cta}
                  </Link>
                </div>
              </HoverScale>
            </StaggerItem>
          ))}
        </StaggerContainer>

        {/* Daily cost note */}
        <FadeIn>
          <div className="bg-white border border-border-light rounded-2xl shadow-sm rounded-2xl p-6 mb-12 text-center">
            <p className="text-text-secondary text-sm">
              That&apos;s just <span className="text-saffron font-bold">₹33/day</span> for Starter — less than a cup of chai.
              <br />All plans include Hindi/English support and live exchange rates.
            </p>
          </div>
        </FadeIn>

        {/* Comparison Table Toggle */}
        <ScrollReveal>
          <div className="text-center mb-8">
            <button
              onClick={() => setShowComparison(!showComparison)}
              className="inline-flex items-center gap-2 bg-gray-50 hover:bg-gray-100 border border-border-light text-text-primary px-6 py-3 rounded-xl font-medium text-sm transition-all"
            >
              {showComparison ? 'Hide' : 'Show'} Full Feature Comparison <ArrowRight size={14} className={`transition-transform ${showComparison ? 'rotate-90' : ''}`} />
            </button>
          </div>
        </ScrollReveal>

        {/* Comparison Table */}
        {showComparison && (
          <FadeIn>
            <div className="overflow-x-auto mb-12">
              <table className="w-full comparison-table text-sm">
                <thead>
                  <tr>
                    <th className="text-left p-3 text-text-primary font-heading font-bold border border-border-light rounded-tl-lg">Feature</th>
                    <th className="p-3 text-text-primary font-heading font-bold border border-border-light">Free</th>
                    <th className="p-3 text-text-primary font-heading font-bold border border-border-light">Starter</th>
                    <th className="p-3 text-saffron font-heading font-bold border border-saffron/30 bg-saffron/5">Pro</th>
                    <th className="p-3 text-text-primary font-heading font-bold border border-border-light rounded-tr-lg">Enterprise</th>
                  </tr>
                </thead>
                <tbody>
                  {comparisonFeatures.map((row) => (
                    <tr key={row.feature}>
                      <td className="text-left p-3 text-text-secondary border border-border-light font-medium">{row.feature}</td>
                      {(['free', 'starter', 'pro', 'enterprise'] as const).map((plan) => {
                        const val = row[plan];
                        return (
                          <td key={plan} className={`p-3 border border-border-light ${plan === 'pro' ? 'bg-saffron/3 border-saffron/15' : ''}`}>
                            {typeof val === 'boolean' ? (
                              val ? <CheckCircle size={16} className="text-green-light mx-auto" /> : <X size={16} className="text-text-secondary/30 mx-auto" />
                            ) : (
                              <span className="text-text-secondary text-xs">{val}</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </FadeIn>
        )}

        {/* FAQs */}
        <FadeIn className="text-center mb-8">
          <h2 className="font-heading text-2xl font-bold text-text-primary">Pricing FAQ</h2>
        </FadeIn>
        <div className="max-w-3xl mx-auto space-y-3 mb-12">
          {faqs.map((faq, i) => (
            <ScrollReveal key={i} delay={i * 0.05}>
              <Accordion
                question={faq.q}
                answer={faq.a}
                isOpen={openFaq === i}
                onToggle={() => setOpenFaq(openFaq === i ? null : i)}
              />
            </ScrollReveal>
          ))}
        </div>

        {/* Enterprise CTA */}
        <ScrollReveal>
          <div className="text-center bg-white border border-border-light rounded-2xl shadow-sm rounded-2xl p-8 gradient-border border-0">
            <h3 className="font-heading text-xl font-bold text-text-primary mb-2">Need a Custom Plan?</h3>
            <p className="text-text-secondary text-sm mb-6">For teams, CHAs, and enterprises with specific requirements.</p>
            <Link href="/contact" className="inline-flex items-center gap-2 bg-saffron hover:bg-saffron-light text-white px-6 py-3 rounded-xl font-semibold transition-all btn-glow">
              Contact Sales <ArrowRight size={16} />
            </Link>
          </div>
        </ScrollReveal>
      </div>

      {/* Trust Logos Below Pricing */}
      <TrustLogosBar />
    </PublicPageLayout>
  );
}
