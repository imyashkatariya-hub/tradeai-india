'use client';

import Link from 'next/link';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FadeIn, StaggerContainer, StaggerItem, HoverScale, GlowOrb, TypewriterText, ScrollReveal, Accordion } from '@/components/motion';
import { LogoFull } from '@/components/Logo';
import DashboardPreview from '@/components/DashboardPreview';
import ChatWidget from '@/components/ChatWidget';
import { TrustLogosBar, DataSourcesBar, DemoBanner } from '@/components/TrustBar';
import {
  Search, Calculator, FileCheck, DollarSign, Users, Ship,
  Package, Shield, BarChart3, Landmark, ArrowRight, CheckCircle,
  Globe, MessageCircle, Zap, Lock, Star, Menu, X, ChevronRight,
  Clock, XCircle, AlertTriangle, TrendingUp, BookOpen, HelpCircle,
  Handshake, Mail, FileSearch, Building2, ShieldCheck, Route
} from 'lucide-react';

const toolCategories = [
  {
    category: 'Classification & Compliance',
    tools: [
      { icon: Search, name: 'HS Code Classifier', desc: 'Accurate 8-digit ITC-HS codes with AI', slug: 'hs-code-classifier', color: 'from-blue-brand to-blue-light' },
      { icon: FileCheck, name: 'Document Checker', desc: 'Validate export/import docs against 150+ rules', slug: 'document-checker', color: 'from-green-brand to-green-light' },
      { icon: Shield, name: 'Sanctions Checker', desc: 'Screen against OFAC, UN, EU & India MEA', slug: 'sanctions-checker', color: 'from-red-500 to-red-400' },
      { icon: Package, name: 'Packaging Compliance', desc: 'Destination-specific labeling & packaging', slug: 'packaging-compliance', color: 'from-amber-500 to-amber-400' },
    ],
  },
  {
    category: 'Cost & Finance',
    tools: [
      { icon: Calculator, name: 'Duty Calculator', desc: 'BCD + IGST + SWS — complete breakdown', slug: 'duty-calculator', color: 'from-saffron to-saffron-light' },
      { icon: DollarSign, name: 'Landed Cost Calculator', desc: 'Factory to warehouse cost in INR', slug: 'landed-cost-calculator', color: 'from-gold to-gold-light' },
      { icon: Ship, name: 'Freight Predictor', desc: 'Live rates + 30-day trend forecast', slug: 'freight-predictor', color: 'from-cyan-500 to-cyan-400' },
      { icon: Landmark, name: 'Trade Finance', desc: 'LC, DP, DA — payment method guidance', slug: 'trade-finance', color: 'from-emerald-500 to-emerald-400' },
    ],
  },
  {
    category: 'Market Intelligence',
    tools: [
      { icon: Users, name: 'Buyer/Supplier Finder', desc: 'AI-matched partners in 200+ countries', slug: 'buyer-finder', color: 'from-purple-500 to-purple-400' },
      { icon: BarChart3, name: 'Trade Intelligence', desc: 'Market trends & demand forecasting', slug: 'trade-intelligence', color: 'from-indigo-500 to-indigo-400' },
    ],
  },
  {
    category: 'Expert Tools',
    tools: [
      { icon: TrendingUp, name: 'Trade Intel Pro', desc: 'Live trade flows, competitor tracking & price benchmarks', slug: 'trade-intelligence-pro', color: 'from-amber-500 to-yellow-400' },
      { icon: FileSearch, name: 'Smart Doc Processor', desc: 'AI extraction & cross-validation of trade documents', slug: 'smart-doc-processor', color: 'from-amber-500 to-yellow-400' },
      { icon: Building2, name: 'ICEGATE & DGFT Hub', desc: 'Shipping bill tracking, IEC dashboard & notifications', slug: 'icegate-dgft', color: 'from-amber-500 to-yellow-400' },
      { icon: ShieldCheck, name: 'Compliance Dashboard', desc: 'Health score, deadlines & regulatory impact alerts', slug: 'compliance-dashboard', color: 'from-amber-500 to-yellow-400' },
      { icon: Route, name: 'Supply Chain Optimizer', desc: 'Port comparison, shipping rates & cost savings', slug: 'supply-chain', color: 'from-amber-500 to-yellow-400' },
    ],
  },
];

const painPoints = [
  { without: 'Spend 3+ hours searching HS codes manually', with: 'Get accurate HS codes in 30 seconds', icon: Clock },
  { without: 'Guess customs duty — costly surprises at port', with: 'Exact BCD + IGST + SWS breakdown instantly', icon: Calculator },
  { without: 'Document mistakes → customs rejection', with: 'AI checks 150+ rules before you ship', icon: AlertTriangle },
  { without: 'No idea about buyer markets or trends', with: 'AI finds verified buyers in 200+ countries', icon: TrendingUp },
];

const pricingPlans = [
  { name: 'Free', price: '₹0', period: 'forever', features: ['10 AI queries/month', 'Basic HS code lookup', 'Basic duty calculator', 'Community support'], cta: 'Start Free', popular: false },
  { name: 'Starter', price: '₹999', period: '/month', features: ['Unlimited AI queries', 'All 10 basic tools', 'Document checker', 'Email support', 'PDF reports'], cta: 'Get Started', popular: false },
  { name: 'Pro', price: '₹2,999', period: '/month', features: ['Everything in Starter', '5 Expert tools (Trade Intel Pro, Smart Doc, ICEGATE Hub, Compliance, Supply Chain)', 'TradeGuide AI assistant', 'Priority support', 'API access'], cta: 'Go Pro', popular: true },
];

const homeFaqs = [
  { q: 'Is TradeAI really free to start?', a: 'Yes! Our Free plan gives you 10 AI queries per month with no credit card required. Upgrade to Starter (₹999/mo) or Pro (₹2,999/mo) when you need more.' },
  { q: 'How accurate are the HS code classifications?', a: 'Our AI is trained on CBIC and WCO data and achieves 95%+ accuracy on standard product classifications. Every result includes a confidence score so you know how reliable it is.' },
  { q: 'Does TradeAI support Hindi language?', a: 'Haan bilkul! TradeGuide AI fully supports Hindi and Hinglish queries. You can ask questions in Hindi, English, or mix both — the AI understands all three.' },
  { q: 'Is my trade data secure?', a: 'Absolutely. We use 256-bit encryption, don\'t store your query data after processing, and comply with India\'s DPDPA (Digital Personal Data Protection Act). Your trade secrets stay yours.' },
  { q: 'Do I need an IEC to use TradeAI?', a: 'No! You can use all AI tools without an IEC. However, having an IEC and GSTIN unlocks the verified trader badge and marketplace features.' },
];

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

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

      {/* Fixed top stack: Demo Banner + Navbar */}
      <div className="fixed top-0 left-0 right-0 z-50 flex flex-col">
        <DemoBanner />

      {/* Navbar */}
      <motion.nav
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="flex items-center justify-between px-6 md:px-12 h-[68px] glass border-b border-white/8"
      >
        <Link href="/" className="no-underline">
          <LogoFull />
        </Link>

        <div className="hidden md:flex items-center gap-6">
          <a href="#tools" className="text-gray-text text-sm font-medium hover:text-white-off transition-colors">Tools</a>
          <Link href="/marketplace" className="text-gray-text text-sm font-medium hover:text-white-off transition-colors">Marketplace</Link>
          <Link href="/register/buyer" className="text-saffron text-sm font-medium hover:text-saffron-light transition-colors">For Buyers</Link>
          <Link href="/pricing" className="text-gray-text text-sm font-medium hover:text-white-off transition-colors">Pricing</Link>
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
      </div>{/* end fixed top stack */}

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
              <Link href="/marketplace" className="text-white-off text-lg" onClick={() => setMobileMenuOpen(false)}>Marketplace</Link>
              <Link href="/register/buyer" className="text-saffron text-lg font-medium" onClick={() => setMobileMenuOpen(false)}>For Buyers</Link>
              <Link href="/pricing" className="text-white-off text-lg" onClick={() => setMobileMenuOpen(false)}>Pricing</Link>
              <Link href="/login" className="text-white-off text-lg" onClick={() => setMobileMenuOpen(false)}>Login</Link>
              <Link href="/register" className="bg-saffron text-white px-6 py-3 rounded-lg font-semibold text-center">
                Start Free →
              </Link>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===================== HERO ===================== */}
      <section className="relative z-10 min-h-screen flex items-center justify-center text-center px-6 pt-36 pb-20">
        <GlowOrb className="top-[20%] left-1/2 -translate-x-1/2 w-[700px] h-[700px]" color="blue" />
        <GlowOrb className="bottom-[10%] right-[10%] w-[400px] h-[400px]" color="saffron" />

        <div className="max-w-4xl mx-auto">
          <FadeIn delay={0.1}>
            <div className="inline-flex items-center gap-2 bg-saffron/12 border border-saffron/30 text-gold px-4 py-1.5 rounded-full text-sm font-medium mb-7">
              <span className="w-2 h-2 bg-green-light rounded-full" style={{ animation: 'pulse-dot 2s infinite' }} />
              India&apos;s #1 AI-Powered Trade Platform
            </div>
          </FadeIn>

          <FadeIn delay={0.2}>
            <p className="text-saffron/80 font-heading text-xl md:text-2xl font-medium mb-3 tracking-wide">
              व्यापार को आसान बनाएं
            </p>
          </FadeIn>

          <FadeIn delay={0.3}>
            <h1 className="font-heading text-5xl md:text-7xl lg:text-8xl font-extrabold leading-[1.06] tracking-tight mb-4">
              AI <span className="text-gradient-saffron">Import</span> &<br />
              <span className="text-gradient-blue">Export</span> Platform
            </h1>
          </FadeIn>

          <FadeIn delay={0.45}>
            <div className="text-gray-text text-lg md:text-xl max-w-2xl mx-auto mb-4 font-light h-8">
              <TypewriterText
                texts={[
                  'Find HS codes in 30 seconds, not 3 hours',
                  'Calculate customs duty with BCD + IGST + SWS',
                  'Verify export documents against 150+ rules',
                  'Find verified buyers in 200+ countries',
                  'Hindi & English — दोनों भाषाओं में',
                ]}
                className="text-gray-text"
              />
            </div>
          </FadeIn>

          <FadeIn delay={0.55}>
            <p className="text-gray-text/60 text-sm mb-10">
              10 AI tools. Verified marketplace. Hindi & English support.
            </p>
          </FadeIn>

          <FadeIn delay={0.65}>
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

          {/* Social proof */}
          <FadeIn delay={0.8}>
            <div className="mt-14 flex items-center justify-center gap-3 flex-wrap">
              <div className="flex -space-x-2">
                {['bg-blue-brand', 'bg-saffron', 'bg-green-light', 'bg-gold', 'bg-purple-500'].map((bg, i) => (
                  <div key={i} className={`w-8 h-8 rounded-full ${bg} border-2 border-navy flex items-center justify-center text-white text-xs font-bold`}>
                    {String.fromCharCode(65 + i)}
                  </div>
                ))}
              </div>
              <div className="text-sm text-gray-text">
                Trusted by <span className="text-white-off font-semibold">8,000+</span> traders across India
              </div>
            </div>
          </FadeIn>

          {/* Stats strip */}
          <FadeIn delay={0.9}>
            <div className="flex justify-center gap-10 md:gap-16 mt-10 flex-wrap">
              {[
                { num: '8L+', label: 'Queries Processed' },
                { num: '200+', label: 'Countries Covered' },
                { num: '10', label: 'AI Tools' },
                { num: '<30s', label: 'Avg Response' },
              ].map((s) => (
                <div key={s.label} className="text-center">
                  <span className="font-heading text-2xl md:text-3xl font-extrabold text-white-off block">{s.num}</span>
                  <span className="text-xs text-gray-text mt-1 block">{s.label}</span>
                </div>
              ))}
            </div>
          </FadeIn>
        </div>
      </section>

      {/* ===================== TRUST LOGOS BAR ===================== */}
      <TrustLogosBar />

      {/* ===================== DATA SOURCES BAR ===================== */}
      <div className="relative z-10">
        <DataSourcesBar />
      </div>

      {/* ===================== PAIN POINTS COMPARISON ===================== */}
      <section className="relative z-10 section-padding bg-navy-light/50">
        <div className="container-narrow">
          <FadeIn className="text-center mb-14">
            <span className="text-saffron text-sm font-semibold tracking-wider uppercase">Why Traders Switch</span>
            <h2 className="font-heading text-3xl md:text-5xl font-extrabold mt-3 text-white-off">Manual Process vs TradeAI</h2>
            <p className="text-gray-text mt-4 max-w-lg mx-auto">Stop wasting hours on manual work. Let AI handle the complexity.</p>
          </FadeIn>

          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {/* Without */}
            <ScrollReveal>
              <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-6">
                <div className="flex items-center gap-2 mb-5">
                  <XCircle size={20} className="text-red-400" />
                  <h3 className="font-heading font-bold text-red-400">Without TradeAI</h3>
                </div>
                <ul className="space-y-4">
                  {painPoints.map((p, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <XCircle size={16} className="text-red-400/60 mt-0.5 flex-shrink-0" />
                      <span className="text-gray-text text-sm">{p.without}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </ScrollReveal>

            {/* With */}
            <ScrollReveal delay={0.15}>
              <div className="rounded-2xl border border-green-light/20 bg-green-light/5 p-6">
                <div className="flex items-center gap-2 mb-5">
                  <CheckCircle size={20} className="text-green-light" />
                  <h3 className="font-heading font-bold text-green-light">With TradeAI</h3>
                </div>
                <ul className="space-y-4">
                  {painPoints.map((p, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <CheckCircle size={16} className="text-green-light/60 mt-0.5 flex-shrink-0" />
                      <span className="text-white-off text-sm">{p.with}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* ===================== 10 TOOLS ===================== */}
      <section id="tools" className="relative z-10 section-padding">
        <div className="container-narrow">
          <FadeIn className="text-center mb-16">
            <span className="text-saffron text-sm font-semibold tracking-wider uppercase">10 AI-Powered Tools</span>
            <h2 className="font-heading text-3xl md:text-5xl font-extrabold mt-3 text-white-off">Everything You Need to Trade</h2>
            <p className="text-gray-text mt-4 max-w-lg mx-auto">From classification to compliance — every tool an Indian trader needs, powered by AI.</p>
          </FadeIn>

          {toolCategories.map((cat) => (
            <div key={cat.category} className="mb-10 last:mb-0">
              <ScrollReveal>
                <h3 className="text-gray-text text-sm font-semibold tracking-wider uppercase mb-5 flex items-center gap-2">
                  <span className="w-8 h-px bg-gray-text/30" />
                  {cat.category}
                  {cat.category === 'Expert Tools' && (
                    <span className="text-[10px] font-bold tracking-wider px-2 py-0.5 rounded-full bg-gold/15 text-gold border border-gold/25">PRO</span>
                  )}
                </h3>
              </ScrollReveal>
              <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 gap-4" staggerDelay={0.08}>
                {cat.tools.map((tool) => (
                  <StaggerItem key={tool.name}>
                    <Link href={`/tool/${tool.slug}`} className="no-underline">
                      <HoverScale>
                        <div className="glass-card rounded-2xl p-5 cursor-pointer card-shine h-full flex items-start gap-4">
                          <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${tool.color} flex items-center justify-center shadow-lg flex-shrink-0`}>
                            <tool.icon size={20} className="text-white" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="font-heading font-bold text-base text-white-off mb-1">{tool.name}</h4>
                            <p className="text-gray-text text-sm leading-relaxed">{tool.desc}</p>
                          </div>
                          <ChevronRight size={16} className="text-gray-text/50 mt-1 flex-shrink-0" />
                        </div>
                      </HoverScale>
                    </Link>
                  </StaggerItem>
                ))}
              </StaggerContainer>
            </div>
          ))}
        </div>
      </section>

      {/* ===================== HOW IT WORKS ===================== */}
      <section className="relative z-10 section-padding bg-navy-light/50">
        <div className="max-w-5xl mx-auto">
          <FadeIn className="text-center mb-16">
            <span className="text-blue-light text-sm font-semibold tracking-wider uppercase">Simple Process</span>
            <h2 className="font-heading text-3xl md:text-5xl font-extrabold mt-3 text-white-off">How TradeAI Works</h2>
          </FadeIn>

          <StaggerContainer className="grid grid-cols-1 md:grid-cols-4 gap-8" staggerDelay={0.15}>
            {[
              { step: '01', icon: Lock, title: 'Verify', desc: 'Register with GST + IEC for trusted trader badge' },
              { step: '02', icon: MessageCircle, title: 'Ask AI', desc: 'Describe your query in Hindi or English' },
              { step: '03', icon: Zap, title: 'Get Results', desc: 'AI analyses CBIC, DGFT, RBI data in 30 seconds' },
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

      {/* ===================== DASHBOARD PREVIEW ===================== */}
      <div className="relative z-10">
        <DashboardPreview />
      </div>

      {/* ===================== TRADEGUIDE HIGHLIGHT ===================== */}
      <section className="relative z-10 section-padding">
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
                        className="bg-blue-brand/10 rounded-xl rounded-br-none p-3 text-blue-light max-w-[80%] ml-auto text-xs md:text-sm"
                      >
                        Mujhe cotton shirts export karne hain Germany ko
                      </motion.div>
                      <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.8 }}
                        className="bg-white/5 rounded-xl rounded-bl-none p-3 text-white-off max-w-[85%] text-xs md:text-sm"
                      >
                        Bahut accha! Cotton shirts Germany mein high demand mein hain. Pehle 3 cheezein bataiye:<br /><br />
                        1. Kya aapki company registered hai? (GST/IEC)<br />
                        2. Pehle kabhi export kiya hai?<br />
                        3. Kitni quantity bhejni hai?
                      </motion.div>
                      <motion.div
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        viewport={{ once: true }}
                        transition={{ delay: 1.1 }}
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

      {/* ===================== TRUST SECTION ===================== */}
      <section className="relative z-10 section-padding bg-navy-light/50">
        <div className="max-w-5xl mx-auto text-center">
          <FadeIn>
            <span className="text-green-light text-sm font-semibold tracking-wider uppercase">Trust & Security</span>
            <h2 className="font-heading text-3xl md:text-5xl font-extrabold mt-3 text-white-off">Built on Verified Data</h2>
            <p className="text-gray-text mt-4 max-w-lg mx-auto">Every result includes confidence scores, data sources, and timestamps. No black boxes.</p>
          </FadeIn>

          <StaggerContainer className="grid grid-cols-2 md:grid-cols-3 gap-5 mt-12" staggerDelay={0.1}>
            {[
              { icon: '🛡️', title: 'DPDPA Compliant', desc: 'Full compliance with India\'s data protection law' },
              { icon: '🔒', title: '256-bit Encryption', desc: 'Bank-grade encryption on all data' },
              { icon: '📋', title: 'CBIC Data', desc: 'Official customs tariff data source' },
              { icon: '🏢', title: 'GST & IEC Verified', desc: 'Government API verified traders' },
              { icon: '📊', title: 'Confidence Scores', desc: 'Every result rated for accuracy' },
              { icon: '🚫', title: 'No Data Stored', desc: 'Queries deleted after processing' },
            ].map((t) => (
              <StaggerItem key={t.title}>
                <HoverScale>
                  <div className="glass-card rounded-xl p-5 text-center">
                    <span className="text-3xl block">{t.icon}</span>
                    <h3 className="font-heading font-bold text-white-off mt-3 mb-1 text-sm md:text-base">{t.title}</h3>
                    <p className="text-gray-text text-xs">{t.desc}</p>
                  </div>
                </HoverScale>
              </StaggerItem>
            ))}
          </StaggerContainer>

          <ScrollReveal delay={0.3}>
            <Link href="/trust" className="inline-flex items-center gap-2 text-blue-light text-sm font-medium mt-8 hover:underline">
              Learn more about our security <ArrowRight size={14} />
            </Link>
          </ScrollReveal>
        </div>
      </section>

      {/* ===================== PRICING PREVIEW ===================== */}
      <section className="relative z-10 section-padding">
        <div className="max-w-5xl mx-auto">
          <FadeIn className="text-center mb-14">
            <span className="text-gold text-sm font-semibold tracking-wider uppercase">Simple Pricing</span>
            <h2 className="font-heading text-3xl md:text-5xl font-extrabold mt-3 text-white-off">Start Free, Scale as You Grow</h2>
            <p className="text-gray-text mt-4">No hidden fees. Cancel anytime. Starter is just ₹33/day.</p>
          </FadeIn>

          <StaggerContainer className="grid grid-cols-1 md:grid-cols-3 gap-5" staggerDelay={0.1}>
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

          <ScrollReveal delay={0.2}>
            <div className="text-center mt-8">
              <Link href="/pricing" className="inline-flex items-center gap-2 text-blue-light text-sm font-medium hover:underline">
                Compare all plans & features <ArrowRight size={14} />
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* ===================== FAQ PREVIEW ===================== */}
      <section className="relative z-10 section-padding bg-navy-light/50">
        <div className="max-w-3xl mx-auto">
          <FadeIn className="text-center mb-12">
            <span className="text-blue-light text-sm font-semibold tracking-wider uppercase">FAQ</span>
            <h2 className="font-heading text-3xl md:text-4xl font-extrabold mt-3 text-white-off">Common Questions</h2>
          </FadeIn>

          <div className="space-y-3">
            {homeFaqs.map((faq, i) => (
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

          <ScrollReveal delay={0.3}>
            <div className="text-center mt-8">
              <Link href="/faq" className="inline-flex items-center gap-2 text-blue-light text-sm font-medium hover:underline">
                See all 20+ FAQs <ArrowRight size={14} />
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* ===================== CTA BANNER ===================== */}
      <section className="relative z-10 section-padding">
        <FadeIn>
          <div className="max-w-3xl mx-auto text-center gradient-border rounded-3xl p-12" style={{ background: 'linear-gradient(135deg, rgba(255,111,0,0.1), rgba(26,94,255,0.1))' }}>
            <h2 className="font-heading text-3xl md:text-4xl font-extrabold text-white-off">
              Ready to Trade Smarter?
            </h2>
            <p className="text-gray-text mt-4 mb-8">
              Join 8,000+ Indian traders. Start free, no credit card required.
            </p>
            <motion.div whileHover={{ scale: 1.05, y: -2 }} whileTap={{ scale: 0.97 }} className="inline-block">
              <Link href="/register" className="inline-flex items-center gap-2 bg-gradient-to-br from-saffron to-saffron-light text-white px-10 py-4 rounded-xl font-semibold text-lg shadow-lg shadow-saffron/35 transition-all btn-glow animate-glow-pulse">
                Get Started Free <ArrowRight size={20} />
              </Link>
            </motion.div>
          </div>
        </FadeIn>
      </section>

      {/* Chat Widget */}
      <ChatWidget />

      {/* ===================== FOOTER ===================== */}
      <footer className="relative z-10 border-t border-white/8 py-16 px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-5 gap-8">
          <div className="col-span-2 md:col-span-1">
            <LogoFull size="small" />
            <p className="text-gray-text text-xs mt-3 leading-relaxed">AI-powered import/export platform for Indian traders.</p>
            <div className="flex gap-3 mt-4">
              {['LinkedIn', 'Twitter'].map((s) => (
                <span key={s} className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-gray-text text-xs hover:bg-white/10 transition-colors cursor-pointer">
                  {s[0]}
                </span>
              ))}
            </div>
          </div>
          <div>
            <h4 className="font-heading font-bold text-white-off mb-4 text-sm">AI Tools</h4>
            <ul className="space-y-2">
              {[
                { name: 'HS Code Classifier', slug: 'hs-code-classifier' },
                { name: 'Duty Calculator', slug: 'duty-calculator' },
                { name: 'Document Checker', slug: 'document-checker' },
                { name: 'Landed Cost', slug: 'landed-cost-calculator' },
                { name: 'Buyer Finder', slug: 'buyer-finder' },
              ].map(t => (
                <li key={t.slug}><Link href={`/tool/${t.slug}`} className="text-gray-text text-xs hover:text-white-off transition-colors">{t.name}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-heading font-bold text-white-off mb-4 text-sm">More Tools</h4>
            <ul className="space-y-2">
              {[
                { name: 'Sanctions Checker', slug: 'sanctions-checker' },
                { name: 'Freight Predictor', slug: 'freight-predictor' },
                { name: 'Packaging', slug: 'packaging-compliance' },
                { name: 'Trade Intelligence', slug: 'trade-intelligence' },
                { name: 'Trade Finance', slug: 'trade-finance' },
              ].map(t => (
                <li key={t.slug}><Link href={`/tool/${t.slug}`} className="text-gray-text text-xs hover:text-white-off transition-colors">{t.name}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-heading font-bold text-white-off mb-4 text-sm">Resources</h4>
            <ul className="space-y-2">
              {[
                { label: 'Blog', href: '/blog' },
                { label: 'FAQ', href: '/faq' },
                { label: 'Glossary', href: '/glossary' },
                { label: 'Trust & Security', href: '/trust' },
                { label: 'Partners', href: '/partners' },
              ].map(t => (
                <li key={t.label}><Link href={t.href} className="text-gray-text text-xs hover:text-white-off transition-colors">{t.label}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-heading font-bold text-white-off mb-4 text-sm">Company</h4>
            <ul className="space-y-2">
              {[
                { label: 'About Us', href: '/about' },
                { label: 'Pricing', href: '/pricing' },
                { label: 'Careers', href: '/careers' },
                { label: 'Contact', href: '/contact' },
                { label: 'Terms', href: '/terms' },
                { label: 'Privacy', href: '/privacy' },
              ].map(t => (
                <li key={t.label}><Link href={t.href} className="text-gray-text text-xs hover:text-white-off transition-colors">{t.label}</Link></li>
              ))}
            </ul>
          </div>
        </div>
        <div className="max-w-6xl mx-auto mt-12 pt-8 border-t border-white/8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-gray-text text-xs">Made with ❤️ in India 🇮🇳</p>
          <p className="text-gray-text text-xs">© 2025 TradeAI India. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
