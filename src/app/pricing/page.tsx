'use client';

import PublicPageLayout from '@/components/PublicPageLayout';
import { CheckCircle, Star, HelpCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useState } from 'react';

const plans = [
  {
    name: 'Free',
    price: '₹0',
    period: 'forever',
    desc: 'Perfect for exploring AI trade tools',
    features: ['10 AI queries/month', 'Basic HS code lookup', 'Basic duty calculator', 'Community support', 'Demo mode access'],
    cta: 'Start Free',
    popular: false,
  },
  {
    name: 'Starter',
    price: '₹999',
    period: '/month',
    desc: 'For regular traders who need reliable tools',
    features: ['Unlimited AI queries', 'All 10 AI tools', 'Document checker with upload', 'Email support', 'PDF report exports', 'Marketplace access'],
    cta: 'Get Started',
    popular: false,
  },
  {
    name: 'Pro',
    price: '₹2,999',
    period: '/month',
    desc: 'For serious traders scaling their business',
    features: ['Everything in Starter', 'TradeGuide AI assistant', 'Buyer/Supplier finder', 'Trade intelligence reports', 'Priority support', 'API access', 'Advanced analytics'],
    cta: 'Go Pro',
    popular: true,
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    period: '',
    desc: 'For large teams and organizations',
    features: ['Everything in Pro', 'White-label reports', 'Dedicated account manager', 'Custom integrations', 'SLA guarantee', 'Bulk processing', 'On-premise option'],
    cta: 'Contact Sales',
    popular: false,
  },
];

const faqs = [
  { q: 'Can I switch plans anytime?', a: 'Yes! You can upgrade or downgrade your plan at any time. Changes take effect immediately and billing is prorated.' },
  { q: 'What payment methods do you accept?', a: 'We accept UPI, credit/debit cards, net banking, and wire transfers. All payments are processed securely through Razorpay.' },
  { q: 'Is there a free trial for paid plans?', a: 'Yes, all paid plans come with a 7-day free trial. No credit card required to start. Cancel anytime during the trial.' },
  { q: 'What happens when I exceed my query limit?', a: 'On the Free plan, you\'ll see a prompt to upgrade. Your existing data and results remain accessible. You can always upgrade instantly.' },
  { q: 'Do you offer discounts for annual billing?', a: 'Yes! Annual plans get 2 months free — that\'s a 16% discount. Contact us for team and enterprise pricing.' },
  { q: 'Can I get a refund?', a: 'We offer a 7-day money-back guarantee on all paid plans. If you\'re not satisfied, we\'ll refund your payment. See our Refund Policy for details.' },
];

export default function PricingPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <PublicPageLayout title="Simple, Transparent Pricing" subtitle="Start free, scale as you grow. No hidden fees. Cancel anytime.">
      {/* Plans Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-16">
        {plans.map((plan, i) => (
          <motion.div
            key={plan.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + i * 0.1 }}
            className={`relative rounded-2xl p-6 border transition-all ${
              plan.popular
                ? 'bg-saffron/10 border-saffron/30 shadow-lg shadow-saffron/10'
                : 'glass-card'
            }`}
          >
            {plan.popular && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-saffron to-saffron-light text-white text-xs font-semibold px-3 py-1 rounded-full flex items-center gap-1 shadow-md">
                <Star size={12} /> Most Popular
              </div>
            )}
            <h3 className="font-heading font-bold text-xl text-white-off">{plan.name}</h3>
            <p className="text-gray-text text-xs mt-1 mb-3">{plan.desc}</p>
            <div className="mb-5">
              <span className="font-heading text-4xl font-extrabold text-white-off">{plan.price}</span>
              <span className="text-gray-text text-sm">{plan.period}</span>
            </div>
            <ul className="space-y-2.5 mb-6">
              {plan.features.map((f) => (
                <li key={f} className="flex items-center gap-2 text-sm text-gray-text">
                  <CheckCircle size={14} className="text-green-light flex-shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
            <Link href="/register" className={`block text-center py-2.5 rounded-xl font-semibold text-sm transition-all ${
              plan.popular
                ? 'bg-saffron hover:bg-saffron-light text-white shadow-lg shadow-saffron/20'
                : 'bg-white/6 hover:bg-white/10 text-white-off border border-white/10'
            }`}>
              {plan.cta}
            </Link>
          </motion.div>
        ))}
      </div>

      {/* Compare Features Note */}
      <div className="glass-card rounded-2xl p-8 mb-12 text-center">
        <p className="text-gray-text">
          That&apos;s just <span className="text-saffron font-bold">₹33/day</span> for Starter — less than a cup of chai.
          <br />All plans include access to the Marketplace and Hindi/English support.
        </p>
      </div>

      {/* FAQs */}
      <div className="mb-8">
        <h2 className="font-heading text-2xl font-bold text-white-off text-center mb-8">Frequently Asked Questions</h2>
        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.05 }}
              className="glass-card rounded-xl overflow-hidden"
            >
              <button
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                className="flex items-center justify-between w-full p-5 text-left"
              >
                <span className="text-white-off font-medium text-sm flex items-center gap-2">
                  <HelpCircle size={16} className="text-saffron flex-shrink-0" />
                  {faq.q}
                </span>
                <span className={`text-gray-text transition-transform duration-200 ${openFaq === i ? 'rotate-180' : ''}`}>▾</span>
              </button>
              {openFaq === i && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  className="px-5 pb-5 pt-0"
                >
                  <p className="text-gray-text text-sm leading-relaxed pl-6">{faq.a}</p>
                </motion.div>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </PublicPageLayout>
  );
}
