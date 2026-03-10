'use client';

import Link from 'next/link';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FadeIn, StaggerContainer, StaggerItem, HoverScale, GlowOrb } from '@/components/motion';
import { LogoIcon, LogoFull } from '@/components/Logo';
import {
  Search, Calculator, FileCheck, DollarSign, Users, Ship,
  Package, Shield, BarChart3, Landmark, ArrowRight, CheckCircle,
  Globe, MessageCircle, Zap, Lock, Star, Menu, X, ChevronRight
} from 'lucide-react';

const tools = [
  { icon: Search, name: 'HS Code Classifier', desc: 'Find correct 8-digit ITC-HS codes with AI precision', tag: 'Most Popular', color: 'from-blue-brand to-blue-light' },
  { icon: Calculator, name: 'Customs Duty Calculator', desc: 'BCD + IGST + SWS + ADD — complete duty breakdown', tag: 'Essential', color: 'from-saffron to-saffron-light' },
  { icon: FileCheck, name: 'Document Checker', desc: 'Cross-check 150+ rules across all trade documents', tag: 'Time Saver', color: 'from-green-brand to-green-light' },
  { icon: DollarSign, name: 'Landed Cost Calculator', desc: 'Factory price to warehouse-delivered cost in INR', tag: 'Planning', color: 'from-gold to-gold-light' },
  { icon: Users, name: 'Buyer/Supplier Finder', desc: 'AI-matched verified buyers in 200+ countries', tag: 'Growth', color: 'from-purple-500 to-purple-400' },
  { icon: Shield, name: 'Sanctions Checker', desc: 'Screen against OFAC, UN, EU & India MEA lists', tag: 'Compliance', color: 'from-red-500 to-red-400' },
  { icon: Ship, name: 'Freight Rate Predictor', desc: 'Current rates + 30-day trend prediction', tag: 'Smart', color: 'from-cyan-500 to-cyan-400' },
  { icon: Package, name: 'Packaging Compliance', desc: 'Destination-specific labeling & packaging rules', tag: 'Export Ready', color: 'from-amber-500 to-amber-400' },
  { icon: BarChart3, name: 'Trade Intelligence', desc: 'Market trends, competitor analysis & demand forecast', tag: 'Insights', color: 'from-indigo-500 to-indigo-400' },
  { icon: Landmark, name: 'Trade Finance Assistant', desc: 'LC, DP, DA — payment method comparison & guidance', tag: 'Finance', color: 'from-emerald-500 to-emerald-400' },
];

const pricingPlans = [
  { name: 'Free', price: '₹0', period: 'forever', features: ['10 AI queries/month', 'Basic HS code lookup', 'Basic duty calculator', 'Community support'], cta: 'Start Free', popular: false },
  { name: 'Starter', price: '₹999', period: '/month', features: ['Unlimited AI queries', 'All 10 tools', 'Document checker', 'Email support', 'PDF reports'], cta: 'Get Started', popular: false },
  { name: 'Pro', price: '₹2,999', period: '/month', features: ['Everything in Starter', 'TradeGuide AI assistant', 'Buyer/Supplier finder', 'Trade intelligence', 'Priority support', 'API access'], cta: 'Go Pro', popular: true },
  { name: 'Enterprise', price: 'Custom', period: '', features: ['Everything in Pro', 'White-label reports', 'Dedicated account manager', 'Custom integrations', 'SLA guarantee', 'Bulk processing'], cta: 'Contact Sales', popular: false },
];

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-navy">
      {/* Background effects */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute inset-0" style={{
          backgroundImage: 'linear-gradient(rgba(26,94,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(26,94,255,0.04) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }} />
        <div className="absolute inset-0"
          style={{
            background: 'radial-gradient(ellipse 80% 60% at 10% 20%, rgba(26,94,255,0.12) 0%, transparent 60%), radial-gradient(ellipse 60% 50% at 90% 80%, rgba(255,111,0,0.07) 0%, transparent 55%)',
          }}
        />
      </div>

      {/* Navbar */}
      <motion.nav
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 md:px-12 h-[68px] glass border-b border-white/8"
      >
        <Link href="/" className="no-underline">
          <LogoFull />
        </Link>

        <div className="hidden md:flex items-center gap-8">
          <a href="#tools" className="text-gray-text text-sm font-medium hover:text-white-off transition-colors">Tools</a>
          <a href="#how-it-works" className="text-gray-text text-sm font-medium hover:text-white-off transition-colors">How It Works</a>
          <a href="#pricing" className="text-gray-text text-sm font-medium hover:text-white-off transition-colors">Pricing</a>
          <Link href="/login" className="text-gray-text text-sm font-medium hover:text-white-off transition-colors">Login</Link>
          <motion.div whileHover={{ scale: 1.03, y: -1 }} whileTap={{ scale: 0.97 }}>
            <Link href="/register" className="bg-saffron hover:bg-saffron-light text-white px-5 py-2 rounded-lg font-semibold text-sm transition-all btn-glow">
              Start Free →
            </Link>
          </motion.div>
        </div>

        <button className="md:hidden text-white" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </motion.nav>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-navy/95 backdrop-blur-xl pt-20 px-6 md:hidden"
          >
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="flex flex-col gap-6"
            >
              <a href="#tools" className="text-white-off text-lg" onClick={() => setMobileMenuOpen(false)}>Tools</a>
              <a href="#how-it-works" className="text-white-off text-lg" onClick={() => setMobileMenuOpen(false)}>How It Works</a>
              <a href="#pricing" className="text-white-off text-lg" onClick={() => setMobileMenuOpen(false)}>Pricing</a>
              <Link href="/login" className="text-white-off text-lg" onClick={() => setMobileMenuOpen(false)}>Login</Link>
              <Link href="/register" className="bg-saffron text-white px-6 py-3 rounded-lg font-semibold text-center">
                Start Free →
              </Link>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero */}
      <section className="relative z-10 min-h-screen flex items-center justify-center text-center px-6 pt-28 pb-20">
        <GlowOrb className="top-[20%] left-1/2 -translate-x-1/2 w-[700px] h-[700px]" color="blue" />
        <GlowOrb className="bottom-[10%] right-[10%] w-[400px] h-[400px]" color="saffron" />

        <div className="max-w-4xl mx-auto">
          <FadeIn delay={0.1}>
            <div className="inline-flex items-center gap-2 bg-saffron/12 border border-saffron/30 text-gold px-4 py-1.5 rounded-full text-sm font-medium mb-7">
              <span className="w-2 h-2 bg-green-light rounded-full" style={{ animation: 'pulse-dot 2s infinite' }} />
              India&apos;s First AI-Powered Trade Platform
            </div>
          </FadeIn>

          <FadeIn delay={0.2}>
            <h1 className="font-heading text-5xl md:text-7xl lg:text-8xl font-extrabold leading-[1.06] tracking-tight mb-6">
              AI <span className="text-gradient-saffron">Import</span> &<br />
              <span className="text-gradient-blue">Export</span> Platform<br />
              for <span className="text-green-light">India</span>
            </h1>
          </FadeIn>

          <FadeIn delay={0.35}>
            <p className="text-gray-text text-lg md:text-xl max-w-xl mx-auto mb-10 font-light">
              10 AI tools. Verified marketplace. Hindi & English.<br />
              From HS codes to customs clearance — in 30 seconds.
            </p>
          </FadeIn>

          <FadeIn delay={0.5}>
            <div className="flex gap-4 justify-center flex-wrap">
              <motion.div whileHover={{ scale: 1.03, y: -2 }} whileTap={{ scale: 0.97 }}>
                <Link href="/register" className="bg-gradient-to-br from-saffron to-saffron-light text-white px-8 py-3.5 rounded-xl font-semibold text-base shadow-lg shadow-saffron/35 hover:shadow-xl hover:shadow-saffron/45 transition-all flex items-center gap-2 btn-glow animate-glow-pulse">
                  Start Free <ArrowRight size={18} />
                </Link>
              </motion.div>
              <motion.div whileHover={{ scale: 1.03, y: -2 }} whileTap={{ scale: 0.97 }}>
                <a href="#tools" className="bg-white/6 text-white-off px-8 py-3.5 rounded-xl font-medium text-base border border-white/15 hover:border-white/25 hover:bg-white/10 transition-all flex items-center gap-2">
                  <MessageCircle size={18} /> See All Tools
                </a>
              </motion.div>
            </div>
          </FadeIn>

          <FadeIn delay={0.65}>
            <div className="flex justify-center gap-12 mt-16 flex-wrap">
              {[
                { num: '8L+', label: 'Indian Traders' },
                { num: '10', label: 'AI Tools' },
                { num: '30s', label: 'Results' },
                { num: '₹999', label: '/month' },
              ].map((s) => (
                <div key={s.label} className="text-center">
                  <span className="font-heading text-3xl font-extrabold text-white-off block">
                    {s.num.includes('₹') ? <><span className="text-saffron">₹</span>{s.num.replace('₹', '')}</> : s.num}
                  </span>
                  <span className="text-xs text-gray-text mt-1 block">{s.label}</span>
                </div>
              ))}
            </div>
          </FadeIn>
        </div>
      </section>

      {/* Problem strip */}
      <div className="relative z-10 bg-saffron/6 border-y border-saffron/15 py-4 overflow-hidden">
        <div className="flex gap-12 items-center whitespace-nowrap w-max" style={{ animation: 'scroll-left 30s linear infinite' }}>
          {[...Array(2)].map((_, i) => (
            <div key={i} className="flex gap-12 items-center">
              {[
                'Wrong HS codes → Shipments stuck at port',
                'Manual duty calculation → Costly errors',
                'Document mistakes → Customs rejection',
                'No buyer access → Limited growth',
                'Compliance gaps → Legal penalties',
                'Hindi support zero → SMEs excluded',
              ].map((text) => (
                <span key={text + i} className="flex items-center gap-2 text-sm text-gray-text">
                  <span className="w-1.5 h-1.5 bg-saffron rounded-full flex-shrink-0" />
                  {text}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Tools Grid */}
      <section id="tools" className="relative z-10 py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <FadeIn className="text-center mb-16">
            <span className="text-saffron text-sm font-semibold tracking-wider uppercase">10 AI-Powered Tools</span>
            <h2 className="font-heading text-4xl md:text-5xl font-extrabold mt-3 text-white-off">Everything You Need to Trade</h2>
            <p className="text-gray-text mt-4 max-w-lg mx-auto">From classification to compliance, every tool an Indian trader needs — powered by AI, built for speed.</p>
          </FadeIn>

          <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5" staggerDelay={0.08}>
            {tools.map((tool) => (
              <StaggerItem key={tool.name}>
                <HoverScale>
                  <div className="glass-card rounded-2xl p-6 cursor-pointer card-shine h-full">
                    <div className="flex items-start justify-between mb-4">
                      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${tool.color} flex items-center justify-center shadow-lg`}>
                        <tool.icon size={22} className="text-white" />
                      </div>
                      <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-white/5 text-gray-text border border-white/10 font-medium">
                        {tool.tag}
                      </span>
                    </div>
                    <h3 className="font-heading font-bold text-lg text-white-off mb-2">{tool.name}</h3>
                    <p className="text-gray-text text-sm leading-relaxed">{tool.desc}</p>
                  </div>
                </HoverScale>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="relative z-10 py-24 px-6 bg-navy-light/50">
        <div className="max-w-5xl mx-auto">
          <FadeIn className="text-center mb-16">
            <span className="text-blue-light text-sm font-semibold tracking-wider uppercase">Simple Process</span>
            <h2 className="font-heading text-4xl md:text-5xl font-extrabold mt-3 text-white-off">How TradeAI Works</h2>
          </FadeIn>

          <StaggerContainer className="grid grid-cols-1 md:grid-cols-4 gap-8" staggerDelay={0.15}>
            {[
              { step: '01', icon: Lock, title: 'Verify', desc: 'Register with GST + IEC for trusted trader badge' },
              { step: '02', icon: MessageCircle, title: 'Ask AI', desc: 'Describe your product or trade query in Hindi/English' },
              { step: '03', icon: Zap, title: 'Get Results', desc: 'AI analyses data from CBIC, DGFT, RBI in 30 seconds' },
              { step: '04', icon: Globe, title: 'Trade', desc: 'Connect with verified buyers and start trading' },
            ].map((item) => (
              <StaggerItem key={item.step}>
                <div className="text-center group">
                  <motion.div
                    whileHover={{ scale: 1.1, rotate: 3 }}
                    transition={{ type: 'spring', stiffness: 300 }}
                    className="w-16 h-16 rounded-2xl bg-blue-brand/10 border border-blue-brand/20 flex items-center justify-center mx-auto mb-4 group-hover:bg-blue-brand/20 transition-colors"
                  >
                    <item.icon size={28} className="text-blue-light" />
                  </motion.div>
                  <span className="text-saffron font-heading font-bold text-sm">{item.step}</span>
                  <h3 className="font-heading font-bold text-xl text-white-off mt-1 mb-2">{item.title}</h3>
                  <p className="text-gray-text text-sm">{item.desc}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* TradeGuide Highlight */}
      <section className="relative z-10 py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <FadeIn>
            <div className="glass-card rounded-3xl p-8 md:p-12 border-0 gradient-border" style={{ background: 'linear-gradient(135deg, rgba(26,94,255,0.08), rgba(255,111,0,0.08))' }}>
              <div className="grid md:grid-cols-2 gap-12 items-center">
                <FadeIn direction="left" delay={0.2}>
                  <div>
                    <span className="text-saffron text-sm font-semibold tracking-wider uppercase">TradeGuide AI</span>
                    <h2 className="font-heading text-3xl md:text-4xl font-extrabold mt-3 text-white-off">Your Personal Export Guide</h2>
                    <p className="text-gray-text mt-4 leading-relaxed">
                      First time exporting? TradeGuide walks you through every step — from IEC registration to receiving payment.
                      In Hindi or English. Like having an expert friend.
                    </p>
                    <div className="mt-6 space-y-3">
                      {[
                        'Step-by-step guidance through 8 export stages',
                        'Hindi & English bilingual support',
                        'Links to exact government forms & portals',
                        'Integrates with all 10 AI tools mid-conversation',
                      ].map((f, i) => (
                        <FadeIn key={f} delay={0.3 + i * 0.1} direction="left">
                          <div className="flex items-center gap-3">
                            <CheckCircle size={16} className="text-green-light flex-shrink-0" />
                            <span className="text-white-off text-sm">{f}</span>
                          </div>
                        </FadeIn>
                      ))}
                    </div>
                    <motion.div whileHover={{ scale: 1.03, y: -2 }} whileTap={{ scale: 0.97 }} className="inline-block mt-8">
                      <Link href="/register" className="inline-flex items-center gap-2 bg-saffron hover:bg-saffron-light text-white px-6 py-3 rounded-xl font-semibold transition-all btn-glow">
                        Try TradeGuide Free <ChevronRight size={18} />
                      </Link>
                    </motion.div>
                  </div>
                </FadeIn>

                <FadeIn direction="right" delay={0.3}>
                  <div className="bg-navy/80 rounded-2xl border border-white/10 p-6 font-mono text-sm shadow-2xl shadow-black/20">
                    <div className="flex items-center gap-2 mb-4 text-gray-text text-xs">
                      <MessageCircle size={14} />
                      TradeGuide AI Chat
                      <span className="ml-auto w-2 h-2 bg-green-light rounded-full" style={{ animation: 'pulse-dot 2s infinite' }} />
                    </div>
                    <div className="space-y-3">
                      <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.5 }}
                        className="bg-blue-brand/10 rounded-xl rounded-br-none p-3 text-blue-light max-w-[80%] ml-auto"
                      >
                        Mujhe cotton shirts export karne hain Germany ko
                      </motion.div>
                      <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.8 }}
                        className="bg-white/5 rounded-xl rounded-bl-none p-3 text-white-off max-w-[85%]"
                      >
                        Bahut accha! Cotton shirts Germany mein high demand mein hain. Pehle 3 cheezein bataiye:<br /><br />
                        1. Kya aapki company registered hai? (GST/IEC)<br />
                        2. Pehle kabhi export kiya hai?<br />
                        3. Kitni quantity bhejni hai?
                      </motion.div>
                      <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 1.1 }}
                        className="bg-blue-brand/10 rounded-xl rounded-br-none p-3 text-blue-light max-w-[80%] ml-auto"
                      >
                        Haan GST hai, pehli baar export karunga
                      </motion.div>
                      <motion.div
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        viewport={{ once: true }}
                        transition={{ delay: 1.4 }}
                        className="flex items-center gap-1 text-gray-text"
                      >
                        <span className="w-1.5 h-1.5 bg-green-light rounded-full" style={{ animation: 'pulse-dot 1s infinite' }} />
                        <span className="text-xs">TradeGuide is typing...</span>
                      </motion.div>
                    </div>
                  </div>
                </FadeIn>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* Trust Section */}
      <section className="relative z-10 py-24 px-6 bg-navy-light/50">
        <div className="max-w-5xl mx-auto text-center">
          <FadeIn>
            <span className="text-green-light text-sm font-semibold tracking-wider uppercase">Trust & Security</span>
            <h2 className="font-heading text-4xl md:text-5xl font-extrabold mt-3 text-white-off">Built on Verified Data</h2>
            <p className="text-gray-text mt-4 max-w-lg mx-auto">Every result includes confidence scores, data sources, and timestamps. No black boxes.</p>
          </FadeIn>

          <StaggerContainer className="grid grid-cols-2 md:grid-cols-3 gap-5 mt-12" staggerDelay={0.1}>
            {[
              { icon: '🏢', title: 'GST Verified', desc: 'GSTIN verified via government API' },
              { icon: '📋', title: 'IEC Verified', desc: 'Import/Export Code from DGFT' },
              { icon: '🛡️', title: 'Sanctions Screening', desc: 'OFAC + UN + EU + India lists' },
              { icon: '🔒', title: 'Data Encrypted', desc: 'End-to-end encryption on all docs' },
              { icon: '🏦', title: 'Bank Verified', desc: 'Penny drop verification' },
              { icon: '📊', title: 'AI Confidence Score', desc: 'Every result rated for accuracy' },
            ].map((t) => (
              <StaggerItem key={t.title}>
                <HoverScale>
                  <div className="glass-card rounded-xl p-5 text-center">
                    <span className="text-3xl block">{t.icon}</span>
                    <h3 className="font-heading font-bold text-white-off mt-3 mb-1">{t.title}</h3>
                    <p className="text-gray-text text-xs">{t.desc}</p>
                  </div>
                </HoverScale>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="relative z-10 py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <FadeIn className="text-center mb-16">
            <span className="text-gold text-sm font-semibold tracking-wider uppercase">Simple Pricing</span>
            <h2 className="font-heading text-4xl md:text-5xl font-extrabold mt-3 text-white-off">Start Free, Scale as You Grow</h2>
            <p className="text-gray-text mt-4">No hidden fees. Cancel anytime. That&apos;s just ₹33/day for Starter.</p>
          </FadeIn>

          <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5" staggerDelay={0.1}>
            {pricingPlans.map((plan) => (
              <StaggerItem key={plan.name}>
                <HoverScale scale={1.03}>
                  <div className={`relative rounded-2xl p-6 border transition-all h-full ${
                    plan.popular
                      ? 'bg-saffron/10 border-saffron/30 shadow-lg shadow-saffron/10'
                      : 'glass-card'
                  }`}>
                    {plan.popular && (
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-saffron to-saffron-light text-white text-xs font-semibold px-3 py-1 rounded-full flex items-center gap-1 shadow-md">
                        <Star size={12} /> Most Popular
                      </div>
                    )}
                    <h3 className="font-heading font-bold text-xl text-white-off">{plan.name}</h3>
                    <div className="mt-3 mb-5">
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
                  </div>
                </HoverScale>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="relative z-10 py-24 px-6">
        <FadeIn>
          <div className="max-w-3xl mx-auto text-center gradient-border rounded-3xl p-12" style={{ background: 'linear-gradient(135deg, rgba(255,111,0,0.1), rgba(26,94,255,0.1))' }}>
            <h2 className="font-heading text-3xl md:text-4xl font-extrabold text-white-off">
              Ready to Trade Smarter?
            </h2>
            <p className="text-gray-text mt-4 mb-8">
              Join 8 lakh+ Indian traders. Start free, no credit card required.
            </p>
            <motion.div whileHover={{ scale: 1.05, y: -2 }} whileTap={{ scale: 0.97 }} className="inline-block">
              <Link href="/register" className="inline-flex items-center gap-2 bg-gradient-to-br from-saffron to-saffron-light text-white px-10 py-4 rounded-xl font-semibold text-lg shadow-lg shadow-saffron/35 transition-all btn-glow animate-glow-pulse">
                Get Started Free <ArrowRight size={20} />
              </Link>
            </motion.div>
          </div>
        </FadeIn>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/8 py-16 px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
          <div>
            <h4 className="font-heading font-bold text-white-off mb-4">AI Tools</h4>
            <ul className="space-y-2">
              {['HS Code Classifier', 'Duty Calculator', 'Document Checker', 'Landed Cost', 'Buyer Finder'].map(t => (
                <li key={t}><Link href="/register" className="text-gray-text text-sm hover:text-white-off transition-colors">{t}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-heading font-bold text-white-off mb-4">More Tools</h4>
            <ul className="space-y-2">
              {['Sanctions Checker', 'Freight Predictor', 'Packaging Compliance', 'Trade Intelligence', 'Trade Finance'].map(t => (
                <li key={t}><Link href="/register" className="text-gray-text text-sm hover:text-white-off transition-colors">{t}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-heading font-bold text-white-off mb-4">Company</h4>
            <ul className="space-y-2">
              {[
                { label: 'About Us', href: '/about' },
                { label: 'Pricing', href: '/pricing' },
                { label: 'Blog', href: '/blog' },
                { label: 'Careers', href: '/careers' },
                { label: 'Contact', href: '/contact' },
              ].map(t => (
                <li key={t.label}><Link href={t.href} className="text-gray-text text-sm hover:text-white-off transition-colors">{t.label}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-heading font-bold text-white-off mb-4">Legal</h4>
            <ul className="space-y-2">
              {[
                { label: 'Terms of Service', href: '/terms' },
                { label: 'Privacy Policy', href: '/privacy' },
                { label: 'Disclaimer', href: '/disclaimer' },
                { label: 'Refund Policy', href: '/refund' },
              ].map(t => (
                <li key={t.label}><Link href={t.href} className="text-gray-text text-sm hover:text-white-off transition-colors">{t.label}</Link></li>
              ))}
            </ul>
          </div>
        </div>
        <div className="max-w-6xl mx-auto mt-12 pt-8 border-t border-white/8 flex flex-col md:flex-row items-center justify-between gap-4">
          <LogoFull size="small" />
          <p className="text-gray-text text-sm">© 2025 TradeAI India. All rights reserved. Made in India 🇮🇳</p>
        </div>
      </footer>
    </div>
  );
}
