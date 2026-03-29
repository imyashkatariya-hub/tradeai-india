'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FadeIn, StaggerContainer, StaggerItem, HoverScale, GlowOrb, TypewriterText, ScrollReveal, Accordion } from '@/components/motion';
import { LogoFull } from '@/components/Logo';
import DashboardPreview from '@/components/DashboardPreview';
import ChatWidget from '@/components/ChatWidget';
import { TrustLogosBar, DataSourcesBar, DemoBanner } from '@/components/TrustBar';
import { EnterpriseDataSources, TrustedDataTrio } from '@/components/trust';
import {
  Search, Calculator, FileCheck, DollarSign, Users, Ship,
  Package, Shield, BarChart3, Landmark, ArrowRight, CheckCircle,
  Globe, MessageCircle, Zap, Lock, Star, Menu, X, ChevronRight,
  Clock, XCircle, AlertTriangle, TrendingUp, BookOpen, HelpCircle,
  Handshake, Mail, FileSearch, Building2, ShieldCheck, Route
} from 'lucide-react';

// 3D icon image mapping for tool cards
const tool3dIcons: Record<string, string> = {
  'hs-code-classifier': '/icons/3d/hs-code.png',
  'hs-code': '/icons/3d/hs-code.png',
  'duty-calculator': '/icons/3d/duty-calc.png',
  'fta-finder': '/icons/3d/fta-finder.png',
  'compliance-dashboard': '/icons/3d/compliance.png',
  'landed-cost': '/icons/3d/landed-cost.png',
  'landed-cost-calculator': '/icons/3d/landed-cost.png',
  'icegate-dgft': '/icons/3d/icegate.png',
  'document-generator': '/icons/3d/doc-generator.png',
  'trade-intelligence': '/icons/3d/trade-intel.png',
  'trade-intelligence-pro': '/icons/3d/trade-intel-pro.png',
  'smart-doc-processor': '/icons/3d/smart-doc.png',
  'supply-chain': '/icons/3d/supply-chain.png',
  'buyer-finder': '/icons/3d/buyer-finder.png',
  'freight-predictor': '/icons/3d/freight.png',
  'sanctions-checker': '/icons/3d/sanctions.png',
  'packaging-compliance': '/icons/3d/packaging.png',
  'trade-finance': '/icons/3d/trade-finance.png',
  'customs-assistant': '/icons/3d/customs.png',
  'document-checker': '/icons/3d/doc-checker.png',
};

// Icons that need larger rendering due to compact illustration
const toolIconSize: Record<string, number> = {
  'trade-finance': 64,
  'exchange-rate': 56,
  'pricing-coins': 64,
};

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
      { icon: Calculator, name: 'Duty Calculator', desc: 'BCD + IGST + SWS -- complete breakdown', slug: 'duty-calculator', color: 'from-saffron to-saffron-light' },
      { icon: DollarSign, name: 'Landed Cost Calculator', desc: 'Factory to warehouse cost in INR', slug: 'landed-cost-calculator', color: 'from-gold to-gold-light' },
      { icon: Ship, name: 'Freight Predictor', desc: 'Live rates + 30-day trend forecast', slug: 'freight-predictor', color: 'from-cyan-500 to-cyan-400' },
      { icon: Landmark, name: 'Trade Finance', desc: 'LC, DP, DA -- payment method guidance', slug: 'trade-finance', color: 'from-emerald-500 to-emerald-400' },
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
  { without: 'Guess customs duty -- costly surprises at port', with: 'Exact BCD + IGST + SWS breakdown instantly', icon: Calculator },
  { without: 'Document mistakes → customs rejection', with: 'AI checks 150+ rules before you ship', icon: AlertTriangle },
  { without: 'No idea about buyer markets or trends', with: 'AI finds verified buyers in 200+ countries', icon: TrendingUp },
];

const pricingPlans = [
  { name: 'Free', price: '\u20B90', period: 'forever', features: ['10 AI queries/month', 'Basic HS code lookup', 'Basic duty calculator', 'Community support'], cta: 'Start Free', popular: false },
  { name: 'Starter', price: '\u20B9999', period: '/month', features: ['Unlimited AI queries', 'All 10 basic tools', 'Document checker', 'Email support', 'PDF reports'], cta: 'Get Started', popular: false },
  { name: 'Pro', price: '\u20B92,999', period: '/month', features: ['Everything in Starter', '5 Expert tools (Trade Intel Pro, Smart Doc, ICEGATE Hub, Compliance, Supply Chain)', 'TradeGuide AI assistant', 'Priority support', 'API access'], cta: 'Go Pro', popular: true },
];

const homeFaqs = [
  { q: 'Is TradeAI really free to start?', a: 'Yes! Our Free plan gives you 10 AI queries per month with no credit card required. Upgrade to Starter (\u20B9999/mo) or Pro (\u20B92,999/mo) when you need more.' },
  { q: 'How accurate are the HS code classifications?', a: 'Our AI is trained on CBIC and WCO data and achieves 95%+ accuracy on standard product classifications. Every result includes a confidence score so you know how reliable it is.' },
  { q: 'Does TradeAI support Hindi language?', a: 'Haan bilkul! TradeGuide AI fully supports Hindi and Hinglish queries. You can ask questions in Hindi, English, or mix both -- the AI understands all three.' },
  { q: 'Is my trade data secure?', a: 'Absolutely. We use 256-bit encryption, don\'t store your query data after processing, and comply with India\'s DPDPA (Digital Personal Data Protection Act). Your trade secrets stay yours.' },
  { q: 'Do I need an IEC to use TradeAI?', a: 'No! You can use all AI tools without an IEC. However, having an IEC and GSTIN unlocks the verified trader badge and marketplace features.' },
];

// Trust section items with 3D icons
const trustItems = [
  { icon: '/icons/3d/compliance-shield.png', title: 'DPDPA Compliant', desc: 'Full compliance with India\'s data protection law' },
  { icon: '/icons/3d/trust-lock.png', title: '256-bit Encryption', desc: 'Bank-grade encryption on all data' },
  { icon: '/icons/3d/document-folder.png', title: 'CBIC Data', desc: 'Official customs tariff data source' },
  { icon: '/icons/3d/kyc-verify.png', title: 'GST & IEC Verified', desc: 'Government API verified traders' },
  { icon: '/icons/3d/data-chart.png', title: 'Confidence Scores', desc: 'Every result rated for accuracy' },
  { icon: '/icons/3d/trust-privacy.png', title: 'No Data Stored', desc: 'Queries deleted after processing' },
];

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <div className="min-h-screen bg-content-bg">
      {/* Background effects — light subtle grid */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute inset-0" style={{
          backgroundImage: 'linear-gradient(rgba(226,232,240,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(226,232,240,0.4) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }} />
        <div className="absolute inset-0" style={{
          background: 'radial-gradient(ellipse 80% 60% at 10% 20%, rgba(26,188,156,0.06) 0%, transparent 60%), radial-gradient(ellipse 60% 50% at 90% 80%, rgba(255,111,0,0.04) 0%, transparent 55%)',
        }} />
      </div>

      {/* Top stack: Demo Banner + Navbar */}
      <div className="relative z-50 flex flex-col">
        <DemoBanner />

      {/* Navbar — light glass */}
      <motion.nav
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="flex items-center justify-between px-6 md:px-12 h-[68px] bg-white/90 backdrop-blur-xl border-b border-border-light shadow-sm"
      >
        <Link href="/" className="no-underline">
          <LogoFull />
        </Link>

        <div className="hidden md:flex items-center gap-6">
          <a href="#tools" className="text-text-secondary text-sm font-medium hover:text-teal transition-colors">Tools</a>
          <Link href="/register/buyer" className="text-teal text-sm font-medium hover:text-teal-dark transition-colors">For Buyers</Link>
          <Link href="/pricing" className="text-text-secondary text-sm font-medium hover:text-teal transition-colors">Pricing</Link>
          <Link href="/login" className="relative z-10 text-text-secondary text-sm font-medium hover:text-teal transition-colors cursor-pointer">Login</Link>
          <Link href="/register" className="relative z-10 bg-gradient-to-r from-saffron to-saffron-light hover:from-saffron-light hover:to-saffron text-white px-6 py-2.5 rounded-full font-semibold text-sm transition-all shadow-lg shadow-saffron/20 hover:shadow-xl hover:shadow-saffron/30">
            Start Free →
          </Link>
        </div>

        <button
          className="md:hidden text-text-primary p-2.5 rounded-lg hover:bg-gray-100 transition-colors"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileMenuOpen}
        >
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
            className="fixed inset-0 z-40 bg-white/95 backdrop-blur-xl pt-20 px-6 md:hidden"
          >
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="flex flex-col gap-6"
            >
              <a href="#tools" className="text-text-primary text-lg" onClick={() => setMobileMenuOpen(false)}>Tools</a>
              <Link href="/register/buyer" className="text-teal text-lg font-medium" onClick={() => setMobileMenuOpen(false)}>For Buyers</Link>
              <Link href="/pricing" className="text-text-primary text-lg" onClick={() => setMobileMenuOpen(false)}>Pricing</Link>
              <Link href="/login" className="text-text-primary text-lg" onClick={() => setMobileMenuOpen(false)}>Login</Link>
              <Link href="/register" className="bg-gradient-to-r from-saffron to-saffron-light text-white px-6 py-3 rounded-full font-semibold text-center shadow-lg shadow-saffron/20">
                Start Free →
              </Link>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===================== HERO ===================== */}
      <section className="relative z-10 min-h-screen flex items-center justify-center text-center px-6 pt-10 pb-20">
        <div className="max-w-5xl mx-auto flex flex-col lg:flex-row items-center gap-12">
          <div className="flex-1 text-center lg:text-left">
            <FadeIn delay={0.1}>
              <div className="inline-flex items-center gap-2 bg-teal/10 border border-teal/20 text-teal px-4 py-1.5 rounded-full text-sm font-medium mb-7">
                <span className="w-2 h-2 bg-teal rounded-full" style={{ animation: 'pulse-dot 2s infinite' }} />
                India&apos;s #1 AI-Powered Trade Platform
              </div>
            </FadeIn>

            <FadeIn delay={0.2}>
              <p className="text-saffron font-heading text-xl md:text-2xl font-medium mb-3 tracking-wide">
                व्यापार को आसान बनाएं
              </p>
            </FadeIn>

            <FadeIn delay={0.3}>
              <h1 className="font-heading text-5xl md:text-7xl font-extrabold leading-[1.06] tracking-tight mb-4 text-text-primary">
                AI <span className="text-gradient-saffron">Import</span> &<br />
                <span className="text-gradient-teal">Export</span> Platform
              </h1>
            </FadeIn>

            <FadeIn delay={0.45}>
              <div className="text-text-secondary text-lg md:text-xl max-w-2xl mb-4 font-light h-8">
                <TypewriterText
                  texts={[
                    'Find HS codes in 30 seconds, not 3 hours',
                    'Calculate customs duty with BCD + IGST + SWS',
                    'Verify export documents against 150+ rules',
                    'Find verified buyers in 200+ countries',
                    'Hindi & English — दोनों भाषाओं में',
                  ]}
                  className="text-text-secondary"
                />
              </div>
            </FadeIn>

            <FadeIn delay={0.55}>
              <p className="text-text-secondary/80 text-sm mb-10">
                10 AI tools. Verified marketplace. Hindi & English support.<br />
                <span className="italic text-xs text-text-secondary/60">The only Indian trade platform using UN-verified official customs data</span>
              </p>
            </FadeIn>

            <FadeIn delay={0.65}>
              <div className="flex gap-4 justify-center lg:justify-start flex-wrap">
                <Link href="/register" className="bg-gradient-to-br from-saffron to-saffron-light text-white px-8 py-3.5 rounded-full font-semibold text-base shadow-lg shadow-saffron/35 hover:shadow-xl hover:shadow-saffron/45 hover:-translate-y-0.5 transition-all flex items-center gap-2 animate-glow-pulse">
                  Start Free <ArrowRight size={18} />
                </Link>
                <a href="#tools" className="bg-white text-text-primary px-8 py-3.5 rounded-full font-medium text-base border border-border-light hover:border-teal/30 hover:bg-teal/5 hover:-translate-y-0.5 transition-all flex items-center gap-2 shadow-sm">
                  <MessageCircle size={18} /> See All Tools
                </a>
              </div>
            </FadeIn>

            {/* Social proof */}
            <FadeIn delay={0.8}>
              <div className="mt-14 flex items-center justify-center lg:justify-start gap-3 flex-wrap">
                <div className="flex -space-x-2">
                  {['bg-blue-brand', 'bg-saffron', 'bg-teal', 'bg-gold', 'bg-purple-500'].map((bg, i) => (
                    <div key={i} className={`w-8 h-8 rounded-full ${bg} border-2 border-white flex items-center justify-center text-white text-xs font-bold shadow-sm`}>
                      {String.fromCharCode(65 + i)}
                    </div>
                  ))}
                </div>
                <div className="text-sm text-text-secondary">
                  Trusted by <span className="text-text-primary font-semibold">8,000+</span> traders across India
                </div>
              </div>
            </FadeIn>
          </div>

          {/* Hero 3D illustration — floating (desktop only) */}
          <FadeIn delay={0.5} className="flex-shrink-0 hidden lg:block">
            <motion.div
              animate={{ y: [0, -12, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            >
              <Image
                src="/icons/3d/hero-landing.png"
                alt="TradeAI 3D Hero"
                width={420}
                height={420}
                className="icon-3d drop-shadow-2xl object-contain"
                priority
              />
            </motion.div>
          </FadeIn>
        </div>

        {/* Stats strip */}
        <div className="absolute bottom-10 left-0 right-0">
          <FadeIn delay={0.9}>
            <div className="flex justify-center gap-10 md:gap-16 flex-wrap">
              {[
                { num: '8L+', label: 'Queries Processed' },
                { num: '200+', label: 'Countries Covered' },
                { num: '10', label: 'AI Tools' },
                { num: '<30s', label: 'Avg Response' },
              ].map((s) => (
                <div key={s.label} className="text-center">
                  <span className="font-heading text-2xl md:text-3xl font-extrabold text-text-primary block">{s.num}</span>
                  <span className="text-xs text-text-secondary mt-1 block">{s.label}</span>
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
      <section className="relative z-10 section-padding bg-white">
        <div className="container-narrow">
          <FadeIn className="text-center mb-14">
            <span className="text-saffron text-sm font-semibold tracking-wider uppercase">Why Traders Switch</span>
            <h2 className="font-heading text-3xl md:text-5xl font-extrabold mt-3 text-text-primary">Manual Process vs TradeAI</h2>
            <p className="text-text-secondary mt-4 max-w-lg mx-auto">Stop wasting hours on manual work. Let AI handle the complexity.</p>
          </FadeIn>

          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {/* Without */}
            <ScrollReveal>
              <div className="rounded-2xl border border-red-200 bg-red-50/50 p-6">
                <div className="flex items-center gap-2 mb-5">
                  <XCircle size={20} className="text-red-500" />
                  <h3 className="font-heading font-bold text-red-600">Without TradeAI</h3>
                </div>
                <ul className="space-y-4">
                  {painPoints.map((p, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <XCircle size={16} className="text-red-400 mt-0.5 flex-shrink-0" />
                      <span className="text-text-secondary text-sm">{p.without}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </ScrollReveal>

            {/* With */}
            <ScrollReveal delay={0.15}>
              <div className="rounded-2xl border border-teal/20 bg-teal/5 p-6">
                <div className="flex items-center gap-2 mb-5">
                  <CheckCircle size={20} className="text-teal" />
                  <h3 className="font-heading font-bold text-teal">With TradeAI</h3>
                </div>
                <ul className="space-y-4">
                  {painPoints.map((p, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <CheckCircle size={16} className="text-teal/70 mt-0.5 flex-shrink-0" />
                      <span className="text-text-primary text-sm">{p.with}</span>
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
            <h2 className="font-heading text-3xl md:text-5xl font-extrabold mt-3 text-text-primary">Everything You Need to Trade</h2>
            <p className="text-text-secondary mt-4 max-w-lg mx-auto">From classification to compliance -- every tool an Indian trader needs, powered by AI.</p>
          </FadeIn>

          {toolCategories.map((cat) => (
            <div key={cat.category} className="mb-10 last:mb-0">
              <ScrollReveal>
                <h3 className="text-text-secondary text-sm font-semibold tracking-wider uppercase mb-5 flex items-center gap-2">
                  <span className="w-8 h-px bg-border-light" />
                  {cat.category}
                  {cat.category === 'Expert Tools' && (
                    <span className="text-[10px] font-bold tracking-wider px-2 py-0.5 rounded-full bg-saffron/10 text-saffron border border-saffron/20">PRO</span>
                  )}
                </h3>
              </ScrollReveal>
              <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 gap-4" staggerDelay={0.08}>
                {cat.tools.map((tool) => (
                  <StaggerItem key={tool.name}>
                    <Link href={`/tool/${tool.slug}`} className="no-underline">
                      <HoverScale>
                        <div className="dash-card rounded-2xl p-5 cursor-pointer card-shine h-full flex items-start gap-4">
                          {/* 3D icon — natural, no background */}
                          <Image
                            src={tool3dIcons[tool.slug] || '/icons/3d/hscode-search.png'}
                            alt={tool.name}
                            width={toolIconSize[tool.slug] || 48}
                            height={toolIconSize[tool.slug] || 48}
                            className="icon-3d flex-shrink-0 object-contain"
                          />
                          <div className="flex-1 min-w-0">
                            <h4 className="font-heading font-bold text-base text-text-primary mb-1">{tool.name}</h4>
                            <p className="text-text-secondary text-sm leading-relaxed">{tool.desc}</p>
                          </div>
                          <ChevronRight size={16} className="text-text-secondary/50 mt-1 flex-shrink-0" />
                        </div>
                      </HoverScale>
                    </Link>
                  </StaggerItem>
                ))}
              </StaggerContainer>
            </div>
          ))}
          <div className="mt-12">
            <EnterpriseDataSources />
          </div>
        </div>
      </section>

      {/* ===================== HOW IT WORKS ===================== */}
      <section className="relative z-10 section-padding bg-white">
        <div className="max-w-5xl mx-auto">
          <FadeIn className="text-center mb-16">
            <span className="text-teal text-sm font-semibold tracking-wider uppercase">Simple Process</span>
            <h2 className="font-heading text-3xl md:text-5xl font-extrabold mt-3 text-text-primary">How TradeAI Works</h2>
          </FadeIn>

          <StaggerContainer className="grid grid-cols-1 md:grid-cols-4 gap-8" staggerDelay={0.15}>
            {[
              { step: '01', image: '/icons/3d/kyc-verify.png', title: 'Verify', desc: 'Register with GST + IEC for trusted trader badge' },
              { step: '02', image: '/icons/3d/tradeguide-bot.png', title: 'Ask AI', desc: 'Describe your query in Hindi or English' },
              { step: '03', image: '/icons/3d/trade-intel.png', title: 'Get Results', desc: 'AI analyses CBIC, DGFT, RBI data in 30 seconds' },
              { step: '04', image: '/icons/3d/buyer-finder.png', title: 'Trade', desc: 'Connect with verified buyers and start trading' },
            ].map((item) => (
              <StaggerItem key={item.step}>
                <div className="text-center group">
                  <motion.div
                    whileHover={{ scale: 1.1, rotate: 3 }}
                    transition={{ type: 'spring', stiffness: 300 }}
                    className="w-16 h-16 rounded-2xl bg-teal/10 border border-teal/20 flex items-center justify-center mx-auto mb-4 group-hover:bg-teal/20 transition-colors"
                  >
                    <Image src={item.image} alt={item.title} width={40} height={40} className="object-contain drop-shadow-sm" />
                  </motion.div>
                  <span className="text-saffron font-heading font-bold text-sm">{item.step}</span>
                  <h3 className="font-heading font-bold text-xl text-text-primary mt-1 mb-2">{item.title}</h3>
                  <p className="text-text-secondary text-sm">{item.desc}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* ===================== TRUSTED DATA SOURCES ===================== */}
      <section className="relative z-10 section-padding">
        <TrustedDataTrio />
      </section>

      {/* ===================== DASHBOARD PREVIEW ===================== */}
      <div className="relative z-10">
        <DashboardPreview />
      </div>

      {/* ===================== TRADEGUIDE HIGHLIGHT ===================== */}
      <section className="relative z-10 section-padding">
        <div className="max-w-5xl mx-auto">
          <FadeIn>
            <div className="bg-white rounded-3xl p-8 md:p-12 border border-border-light shadow-lg" style={{ background: 'linear-gradient(135deg, rgba(26,188,156,0.05), rgba(255,111,0,0.05))' }}>
              <div className="grid md:grid-cols-2 gap-12 items-center">
                <FadeIn direction="left" delay={0.2}>
                  <div>
                    <span className="text-saffron text-sm font-semibold tracking-wider uppercase">TradeGuide AI</span>
                    <h2 className="font-heading text-3xl md:text-4xl font-extrabold mt-3 text-text-primary">Your Personal Export Guide</h2>
                    <p className="text-text-secondary mt-4 leading-relaxed">
                      First time exporting? TradeGuide walks you through every step -- from IEC registration to receiving payment.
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
                            <CheckCircle size={16} className="text-teal flex-shrink-0" />
                            <span className="text-text-primary text-sm">{f}</span>
                          </div>
                        </FadeIn>
                      ))}
                    </div>
                    <motion.div whileHover={{ scale: 1.03, y: -2 }} whileTap={{ scale: 0.97 }} className="inline-block mt-8">
                      <Link href="/tradeguide" className="inline-flex items-center gap-2 bg-gradient-to-r from-saffron to-saffron-light text-white px-6 py-3 rounded-full font-semibold transition-all btn-glow shadow-lg shadow-saffron/20">
                        Try TradeGuide Free <ChevronRight size={18} />
                      </Link>
                    </motion.div>
                  </div>
                </FadeIn>

                <FadeIn direction="right" delay={0.3}>
                  <div className="bg-gray-50 rounded-2xl border border-border-light p-6 font-mono text-sm shadow-md">
                    <div className="flex items-center gap-2 mb-4 text-text-secondary text-xs">
                      <MessageCircle size={14} />
                      TradeGuide AI Chat
                      <span className="ml-auto w-2 h-2 bg-teal rounded-full" style={{ animation: 'pulse-dot 2s infinite' }} />
                    </div>
                    <div className="space-y-3">
                      <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.5 }}
                        className="bg-teal/10 rounded-xl rounded-br-none p-3 text-teal-dark max-w-[80%] ml-auto text-xs md:text-sm"
                      >
                        Mujhe cotton shirts export karne hain Germany ko
                      </motion.div>
                      <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.8 }}
                        className="bg-gray-100 rounded-xl rounded-bl-none p-3 text-text-primary max-w-[85%] text-xs md:text-sm"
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
                        className="flex items-center gap-1 text-text-secondary"
                      >
                        <span className="w-1.5 h-1.5 bg-teal rounded-full" style={{ animation: 'pulse-dot 1s infinite' }} />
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
      <section className="relative z-10 section-padding bg-white">
        <div className="max-w-5xl mx-auto text-center">
          <FadeIn>
            <span className="text-teal text-sm font-semibold tracking-wider uppercase">Trust & Security</span>
            <h2 className="font-heading text-3xl md:text-5xl font-extrabold mt-3 text-text-primary">Built on Verified Data</h2>
            <p className="text-text-secondary mt-4 max-w-lg mx-auto">Every result includes confidence scores, data sources, and timestamps. No black boxes.</p>
          </FadeIn>

          <StaggerContainer className="grid grid-cols-2 md:grid-cols-3 gap-5 mt-12" staggerDelay={0.1}>
            {trustItems.map((t) => (
              <StaggerItem key={t.title}>
                <HoverScale>
                  <div className="dash-card rounded-xl p-5 text-center">
                    <Image src={t.icon} alt={t.title} width={56} height={56} className="mx-auto icon-3d object-contain" />
                    <h3 className="font-heading font-bold text-text-primary mt-3 mb-1 text-sm md:text-base">{t.title}</h3>
                    <p className="text-text-secondary text-xs">{t.desc}</p>
                  </div>
                </HoverScale>
              </StaggerItem>
            ))}
          </StaggerContainer>

          <ScrollReveal delay={0.3}>
            <Link href="/trust" className="inline-flex items-center gap-2 text-teal text-sm font-medium mt-8 hover:underline">
              Learn more about our security <ArrowRight size={14} />
            </Link>
          </ScrollReveal>
        </div>
      </section>

      {/* ===================== PRICING PREVIEW ===================== */}
      <section className="relative z-10 section-padding">
        <div className="max-w-5xl mx-auto">
          <FadeIn className="text-center mb-14">
            <span className="text-saffron text-sm font-semibold tracking-wider uppercase">Simple Pricing</span>
            <h2 className="font-heading text-3xl md:text-5xl font-extrabold mt-3 text-text-primary">Start Free, Scale as You Grow</h2>
            <p className="text-text-secondary mt-4">No hidden fees. Cancel anytime. Starter is just \u20B933/day.</p>
          </FadeIn>

          <StaggerContainer className="grid grid-cols-1 md:grid-cols-3 gap-5" staggerDelay={0.1}>
            {pricingPlans.map((plan) => (
              <StaggerItem key={plan.name}>
                <HoverScale scale={1.03}>
                  <div className={`relative rounded-2xl p-6 border transition-all h-full ${
                    plan.popular
                      ? 'bg-saffron/5 border-saffron/30 shadow-lg shadow-saffron/10'
                      : 'bg-white border-border-light shadow-sm'
                  }`}>
                    {plan.popular && (
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-saffron to-saffron-light text-white text-xs font-semibold px-3 py-1 rounded-full flex items-center gap-1 shadow-md">
                        <Star size={12} /> Most Popular
                      </div>
                    )}
                    <h3 className="font-heading font-bold text-xl text-text-primary">{plan.name}</h3>
                    <div className="mt-3 mb-5">
                      <span className="font-heading text-4xl font-extrabold text-text-primary">{plan.price}</span>
                      <span className="text-text-secondary text-sm">{plan.period}</span>
                    </div>
                    <ul className="space-y-2.5 mb-6">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-center gap-2 text-sm text-text-secondary">
                          <CheckCircle size={14} className="text-teal flex-shrink-0" />
                          {f}
                        </li>
                      ))}
                    </ul>
                    <Link href="/register" className={`block text-center py-2.5 rounded-xl font-semibold text-sm transition-all ${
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

          <ScrollReveal delay={0.2}>
            <div className="text-center mt-8">
              <Link href="/pricing" className="inline-flex items-center gap-2 text-teal text-sm font-medium hover:underline">
                Compare all plans & features <ArrowRight size={14} />
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* ===================== FAQ PREVIEW ===================== */}
      <section className="relative z-10 section-padding bg-white">
        <div className="max-w-3xl mx-auto">
          <FadeIn className="text-center mb-12">
            <span className="text-teal text-sm font-semibold tracking-wider uppercase">FAQ</span>
            <h2 className="font-heading text-3xl md:text-4xl font-extrabold mt-3 text-text-primary">Common Questions</h2>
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
              <Link href="/faq" className="inline-flex items-center gap-2 text-teal text-sm font-medium hover:underline">
                See all 20+ FAQs <ArrowRight size={14} />
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* ===================== CHOOSE YOUR PATH ===================== */}
      <section className="relative z-10 section-padding">
        <div className="max-w-4xl mx-auto">
          <FadeIn className="text-center mb-10">
            <span className="text-saffron text-sm font-semibold tracking-wider uppercase">Get Started</span>
            <h2 className="font-heading text-3xl md:text-5xl font-extrabold mt-3 text-text-primary">Choose Your Path</h2>
            <p className="text-text-secondary mt-4">Join 8,000+ traders. Free to start, no credit card required.</p>
          </FadeIn>

          <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 gap-6" staggerDelay={0.15}>
            {/* Exporter Card */}
            <StaggerItem>
              <HoverScale scale={1.02}>
                <div className="relative bg-white rounded-2xl p-7 border-2 border-saffron/20 shadow-lg hover:border-saffron/40 transition-all h-full">
                  <div className="absolute -top-3 left-6">
                    <span className="text-[10px] font-bold tracking-wider px-2.5 py-1 rounded-full bg-saffron text-white shadow-sm">POPULAR</span>
                  </div>
                  <div className="flex items-center gap-3 mb-4">
                    <Image src="/icons/3d/auth-exporter.png" alt="Exporter" width={48} height={48} className="object-contain" />
                    <div>
                      <h3 className="font-heading font-bold text-lg text-text-primary">Indian Exporter / Seller</h3>
                      <p className="text-text-secondary text-xs">List products, access AI tools, connect with buyers</p>
                    </div>
                  </div>
                  <ul className="space-y-2 mb-6">
                    {['18 AI-powered trade tools', 'List products on marketplace', 'Get buyer leads from 50+ countries', 'Verified exporter badge', 'Free to start'].map((f) => (
                      <li key={f} className="flex items-center gap-2 text-sm text-text-secondary">
                        <CheckCircle size={14} className="text-teal flex-shrink-0" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <Link href="/register/exporter" className="flex items-center justify-between w-full bg-gradient-to-r from-saffron to-saffron-light text-white px-5 py-3 rounded-xl font-semibold text-sm shadow-md shadow-saffron/20 hover:shadow-lg hover:shadow-saffron/30 transition-all">
                    Register as Exporter <ArrowRight size={16} />
                  </Link>
                </div>
              </HoverScale>
            </StaggerItem>

            {/* Buyer Card */}
            <StaggerItem>
              <HoverScale scale={1.02}>
                <div className="relative bg-white rounded-2xl p-7 border-2 border-teal/20 shadow-lg hover:border-teal/40 transition-all h-full">
                  <div className="absolute -top-3 left-6">
                    <span className="text-[10px] font-bold tracking-wider px-2.5 py-1 rounded-full bg-teal text-white shadow-sm">FREE FOREVER</span>
                  </div>
                  <div className="flex items-center gap-3 mb-4">
                    <Image src="/icons/3d/auth-buyer.png" alt="Global Buyer" width={48} height={48} className="object-contain" />
                    <div>
                      <h3 className="font-heading font-bold text-lg text-text-primary">Global Buyer</h3>
                      <p className="text-text-secondary text-xs">Browse exporters, post requirements, send inquiries</p>
                    </div>
                  </div>
                  <ul className="space-y-2 mb-6">
                    {['Browse verified Indian exporters', 'Post buying requirements', 'Send inquiries directly', 'AI-matched supplier suggestions', 'Completely free — forever'].map((f) => (
                      <li key={f} className="flex items-center gap-2 text-sm text-text-secondary">
                        <CheckCircle size={14} className="text-teal flex-shrink-0" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <Link href="/register/buyer" className="flex items-center justify-between w-full bg-gradient-to-r from-teal to-teal-light text-white px-5 py-3 rounded-xl font-semibold text-sm shadow-md shadow-teal/20 hover:shadow-lg hover:shadow-teal/30 transition-all">
                    Register as Buyer <ArrowRight size={16} />
                  </Link>
                </div>
              </HoverScale>
            </StaggerItem>
          </StaggerContainer>

          <FadeIn delay={0.4}>
            <p className="text-center text-text-secondary text-sm mt-6">
              Already have an account? <Link href="/login" className="text-teal font-medium hover:underline">Sign In</Link>
            </p>
          </FadeIn>
        </div>
      </section>

      {/* Chat Widget */}
      <ChatWidget />

      {/* ===================== FOOTER ===================== */}
      <footer className="relative z-10 border-t border-border-light bg-gray-50 py-16 px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-5 gap-8">
          <div className="col-span-2 md:col-span-1">
            <LogoFull size="small" />
            <p className="text-text-secondary text-xs mt-3 leading-relaxed">AI-powered import/export platform for Indian traders.</p>
            <div className="flex gap-3 mt-4">
              {['LinkedIn', 'Twitter'].map((s) => (
                <span key={s} className="w-8 h-8 rounded-lg bg-gray-100 border border-border-light flex items-center justify-center text-text-secondary text-xs hover:bg-gray-200 transition-colors cursor-pointer">
                  {s[0]}
                </span>
              ))}
            </div>
          </div>
          <div>
            <h4 className="font-heading font-bold text-text-primary mb-4 text-sm">AI Tools</h4>
            <ul className="space-y-2">
              {[
                { name: 'HS Code Classifier', slug: 'hs-code-classifier' },
                { name: 'Duty Calculator', slug: 'duty-calculator' },
                { name: 'Document Checker', slug: 'document-checker' },
                { name: 'Landed Cost', slug: 'landed-cost-calculator' },
                { name: 'Buyer Finder', slug: 'buyer-finder' },
              ].map(t => (
                <li key={t.slug}><Link href={`/tool/${t.slug}`} className="text-text-secondary text-xs hover:text-teal transition-colors">{t.name}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-heading font-bold text-text-primary mb-4 text-sm">More Tools</h4>
            <ul className="space-y-2">
              {[
                { name: 'Sanctions Checker', slug: 'sanctions-checker' },
                { name: 'Freight Predictor', slug: 'freight-predictor' },
                { name: 'Packaging', slug: 'packaging-compliance' },
                { name: 'Trade Intelligence', slug: 'trade-intelligence' },
                { name: 'Trade Finance', slug: 'trade-finance' },
              ].map(t => (
                <li key={t.slug}><Link href={`/tool/${t.slug}`} className="text-text-secondary text-xs hover:text-teal transition-colors">{t.name}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-heading font-bold text-text-primary mb-4 text-sm">Resources</h4>
            <ul className="space-y-2">
              {[
                { label: 'Blog', href: '/blog' },
                { label: 'FAQ', href: '/faq' },
                { label: 'Glossary', href: '/glossary' },
                { label: 'Trust & Security', href: '/trust' },
                { label: 'Partners', href: '/partners' },
              ].map(t => (
                <li key={t.label}><Link href={t.href} className="text-text-secondary text-xs hover:text-teal transition-colors">{t.label}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-heading font-bold text-text-primary mb-4 text-sm">Company</h4>
            <ul className="space-y-2">
              {[
                { label: 'About Us', href: '/about' },
                { label: 'Pricing', href: '/pricing' },
                { label: 'Careers', href: '/careers' },
                { label: 'Contact', href: '/contact' },
                { label: 'Terms', href: '/terms' },
                { label: 'Privacy', href: '/privacy' },
              ].map(t => (
                <li key={t.label}><Link href={t.href} className="text-text-secondary text-xs hover:text-teal transition-colors">{t.label}</Link></li>
              ))}
            </ul>
          </div>
        </div>
        <div className="max-w-6xl mx-auto mt-12 pt-8 border-t border-border-light flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-text-secondary text-xs">Made in India</p>
          <p className="text-text-secondary text-xs">&copy; 2025 TradeAI India. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
