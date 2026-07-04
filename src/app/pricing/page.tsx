'use client';

import PublicPageLayout from '@/components/PublicPageLayout';
import { CheckCircle, Star, X, ArrowRight } from 'lucide-react';
import { FadeIn, StaggerContainer, StaggerItem, HoverScale, ScrollReveal, Accordion } from '@/components/motion';
import { TrustLogosBar } from '@/components/TrustBar';
import { DataSourceBadge } from '@/components/trust';
import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import UpgradeModal from '@/components/UpgradeModal';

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
    features: ['Everything in Starter', 'All 19 tools unlocked', 'Shipment Search (600M+ records)', 'Unlimited TradeGuide', 'Trade Intel Pro', 'Compliance Dashboard', 'Priority support', 'API access'],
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
  { feature: 'Shipment Search (600M+ records)', free: false, starter: false, pro: true, enterprise: true },
  { feature: 'Company Trade Profiles', free: false, starter: false, pro: true, enterprise: true },
  { feature: 'Competitor Monitoring Alerts', free: false, starter: false, pro: true, enterprise: true },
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
  const [upgradePlan, setUpgradePlan] = useState<'STARTER' | 'PRO' | null>(null);

  return (
    <PublicPageLayout title="Plans and Pricing" subtitle="Start free, scale as you grow. No hidden fees. Cancel anytime.">
      {/* Pricing Cards */}
      <section className="max-w-[1200px] mx-auto px-6 pt-10 pb-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`relative flex flex-col bg-white rounded-xl ${
                plan.popular
                  ? 'border-2 border-[#2563EB] shadow-lg'
                  : 'border border-gray-200'
              }`}
            >
              {/* Most Popular badge */}
              {plan.popular && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-[#2563EB] text-white text-[11px] font-bold uppercase tracking-wider px-4 py-1 rounded-full whitespace-nowrap">
                  Most Popular
                </div>
              )}

              <div className="flex flex-col flex-1 p-6">
                {/* Plan name */}
                <p className="text-[14px] font-bold uppercase tracking-wide text-[#1E293B]">
                  {plan.name}
                </p>

                {/* Description */}
                <p className="text-[12px] text-[#999] mt-1">
                  {plan.desc}
                </p>

                {/* Price */}
                <div className="mt-4 mb-5">
                  <span className="text-[36px] font-bold text-[#1E293B] leading-none">
                    {plan.price}
                  </span>
                  {plan.period && (
                    <span className="text-[14px] text-[#64748B] ml-1">
                      {plan.period}
                    </span>
                  )}
                </div>

                {/* Features */}
                <ul className="space-y-2.5 flex-1">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-[13px] text-[#1E293B]">
                      <CheckCircle size={14} className="text-green-500 flex-shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>

                {/* CTA */}
                {plan.name === 'Starter' || plan.name === 'Pro' ? (
                  <button
                    onClick={() => setUpgradePlan(plan.name.toUpperCase() as 'STARTER' | 'PRO')}
                    className={`block w-full text-center py-2.5 rounded-lg font-bold text-[13px] mt-6 transition-colors ${
                      plan.popular
                        ? 'bg-[#F5BA31] hover:bg-[#e5ac2a] text-black'
                        : 'bg-white border border-[#2563EB] text-[#2563EB] hover:bg-[#2563EB]/5'
                    }`}
                  >
                    {plan.cta}
                  </button>
                ) : (
                  <Link
                    href={plan.name === 'Enterprise' ? '/contact' : '/register'}
                    className={`block text-center py-2.5 rounded-lg font-bold text-[13px] mt-6 transition-colors ${
                      plan.popular
                        ? 'bg-[#F5BA31] hover:bg-[#e5ac2a] text-black'
                        : 'bg-white border border-[#2563EB] text-[#2563EB] hover:bg-[#2563EB]/5'
                    }`}
                  >
                    {plan.cta}
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Comparison Table Toggle */}
      <section className="max-w-[1200px] mx-auto px-6 pb-4">
        <div className="text-center">
          <button
            onClick={() => setShowComparison(!showComparison)}
            className="inline-flex items-center gap-2 text-[#2563EB] hover:text-[#1d4ed8] font-semibold text-[14px] transition-colors"
          >
            {showComparison ? 'Hide' : 'Show'} Full Feature Comparison
            <ArrowRight size={14} className={`transition-transform ${showComparison ? 'rotate-90' : ''}`} />
          </button>
        </div>
      </section>

      {/* Comparison Table */}
      {showComparison && (
        <section className="max-w-[1200px] mx-auto px-6 pb-16">
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="bg-gray-50">
                  <th className="text-left px-5 py-3.5 font-bold text-[#1E293B] border-b border-gray-200">
                    Feature
                  </th>
                  <th className="px-5 py-3.5 font-bold text-[#1E293B] border-b border-gray-200 text-center">
                    Free
                  </th>
                  <th className="px-5 py-3.5 font-bold text-[#1E293B] border-b border-gray-200 text-center">
                    Starter
                  </th>
                  <th className="px-5 py-3.5 font-bold text-[#2563EB] border-b border-gray-200 text-center">
                    Pro
                  </th>
                  <th className="px-5 py-3.5 font-bold text-[#1E293B] border-b border-gray-200 text-center">
                    Enterprise
                  </th>
                </tr>
              </thead>
              <tbody>
                {comparisonFeatures.map((row, i) => (
                  <tr key={row.feature} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}>
                    <td className="text-left px-5 py-3 text-[#64748B] font-medium border-b border-gray-100">
                      {row.feature}
                    </td>
                    {(['free', 'starter', 'pro', 'enterprise'] as const).map((plan) => {
                      const val = row[plan];
                      return (
                        <td key={plan} className="px-5 py-3 text-center border-b border-gray-100">
                          {typeof val === 'boolean' ? (
                            val ? (
                              <CheckCircle size={16} className="text-green-500 mx-auto" />
                            ) : (
                              <X size={16} className="text-gray-300 mx-auto" />
                            )
                          ) : (
                            <span className="text-[#1E293B] text-[12px] font-medium">{val}</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* FAQ Section */}
      <section className="max-w-[1200px] mx-auto px-6 pb-16">
        <h2 className="text-center text-[24px] font-bold text-[#1E293B] mb-8">
          Frequently Asked Questions
        </h2>
        <div className="max-w-3xl mx-auto space-y-3">
          {faqs.map((faq, i) => (
            <div
              key={i}
              className="bg-white border border-gray-200 rounded-xl overflow-hidden"
            >
              <button
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                className="w-full flex items-center justify-between px-5 py-4 text-left text-[14px] font-semibold text-[#1E293B] hover:bg-gray-50 transition-colors"
              >
                {faq.q}
                <ArrowRight
                  size={14}
                  className={`text-[#64748B] flex-shrink-0 ml-4 transition-transform ${
                    openFaq === i ? 'rotate-90' : ''
                  }`}
                />
              </button>
              {openFaq === i && (
                <div className="px-5 pb-4 text-[13px] text-[#64748B] leading-relaxed">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="bg-[#2563EB] py-16 px-6">
        <div className="max-w-[1200px] mx-auto text-center">
          <h3 className="text-white text-[28px] font-bold mb-3">
            Need a Custom Plan?
          </h3>
          <p className="text-white/80 text-[14px] mb-8">
            For teams, CHAs, and enterprises with specific requirements.
          </p>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 bg-[#F5BA31] hover:bg-[#e5ac2a] text-black px-8 py-3 rounded-lg font-bold text-[14px] transition-colors"
          >
            Contact Sales <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* Trust Logos */}
      <TrustLogosBar />

      <UpgradeModal
        open={upgradePlan !== null}
        onClose={() => setUpgradePlan(null)}
        defaultPlan={upgradePlan || 'PRO'}
      />
    </PublicPageLayout>
  );
}
