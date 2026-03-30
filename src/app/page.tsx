'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FadeIn, StaggerContainer, StaggerItem, HoverScale, TypewriterText, ScrollReveal, Accordion } from '@/components/motion';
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
  Handshake, Mail, FileSearch, Building2, ShieldCheck, Route, Database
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
  'shipment-search': '/icons/3d/trade-intel-pro.png',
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
    category: 'Trade Intelligence',
    tools: [
      { icon: Database, name: 'Shipment Search', desc: 'Search 600M+ India customs records by company or HS code', slug: 'shipment-search', color: 'from-teal to-teal-dark', badge: 'NEW' },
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
    <div className="min-h-screen bg-white">
      {/* Top stack: Demo Banner + Navbar */}
      <div className="relative z-50 flex flex-col">
        <DemoBanner />

        {/* Navbar -- clean white, Zoho-style */}
        <nav className="sticky top-0 z-50 flex items-center justify-between px-6 md:px-12 h-[64px] bg-white border-b border-gray-200">
          <Link href="/" className="no-underline">
            <LogoFull />
          </Link>

          <div className="hidden md:flex items-center gap-8">
            <a href="#tools" className="text-[#1E293B] text-[14px] font-medium hover:text-[#2563EB] transition-colors">Tools</a>
            <Link href="/register/buyer" className="text-[#2563EB] text-[14px] font-semibold hover:text-[#1d4ed8] transition-colors">For Buyers</Link>
            <Link href="/pricing" className="text-[#1E293B] text-[14px] font-medium hover:text-[#2563EB] transition-colors">Pricing</Link>
            <Link href="/login" className="text-[#1E293B] text-[14px] font-medium hover:text-[#2563EB] transition-colors">Login</Link>
            <Link href="/register" className="bg-[#F5BA31] hover:bg-[#e5ab20] text-white px-6 py-2.5 rounded-lg font-bold text-[13px] transition-all shadow-sm">
              Start Free
            </Link>
          </div>

          <button
            className="md:hidden text-[#1E293B] p-2.5 rounded-lg hover:bg-gray-100 transition-colors"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </nav>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-white pt-28 px-6 md:hidden"
          >
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="flex flex-col gap-6"
            >
              <a href="#tools" className="text-[#1E293B] text-lg font-medium" onClick={() => setMobileMenuOpen(false)}>Tools</a>
              <Link href="/register/buyer" className="text-[#2563EB] text-lg font-semibold" onClick={() => setMobileMenuOpen(false)}>For Buyers</Link>
              <Link href="/pricing" className="text-[#1E293B] text-lg font-medium" onClick={() => setMobileMenuOpen(false)}>Pricing</Link>
              <Link href="/login" className="text-[#1E293B] text-lg font-medium" onClick={() => setMobileMenuOpen(false)}>Login</Link>
              <Link href="/register" className="bg-[#F5BA31] hover:bg-[#e5ab20] text-white px-6 py-3 rounded-lg font-bold text-center text-[15px]" onClick={() => setMobileMenuOpen(false)}>
                Start Free
              </Link>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===================== HERO ===================== */}
      <section className="relative z-10 hero-gradient-animated overflow-hidden">
        {/* Floating mini-cards (desktop only) */}
        <div className="hidden lg:block">
          <div className="hero-float-card float-card-1" style={{ top: '18%', left: '3%' }}>
            <div className="text-xl">🔍</div>
            <div>
              <div className="float-card-label">HS Code Found</div>
              <div className="float-card-value" style={{ color: '#2563EB' }}>8471.30</div>
              <div className="float-card-sub">Laptops & Computers</div>
            </div>
          </div>
          <div className="hero-float-card float-card-2" style={{ bottom: '22%', left: '5%' }}>
            <div className="text-xl">📊</div>
            <div>
              <div className="float-card-label">Basic Customs Duty</div>
              <div className="float-card-value" style={{ color: '#16A34A' }}>20%</div>
            </div>
          </div>
          <div className="hero-float-card float-card-3" style={{ top: '15%', right: '3%' }}>
            <div className="text-xl">🤖</div>
            <div>
              <div className="float-card-label">AI Accuracy</div>
              <div className="float-card-value">98.4%</div>
            </div>
          </div>
          <div className="hero-float-card float-card-4" style={{ bottom: '25%', right: '4%' }}>
            <div className="text-xl">👥</div>
            <div>
              <div className="float-card-label">Active Traders</div>
              <div className="float-card-value" style={{ color: '#F59E0B' }}>8,000+</div>
            </div>
          </div>
        </div>

        <div className="max-w-[1200px] mx-auto px-6 py-[80px] md:py-[100px]">
          <div className="flex flex-col lg:flex-row items-center gap-12">
            <div className="flex-1 text-center lg:text-left">
              <FadeIn delay={0.1}>
                <p className="text-[#F5BA31] font-heading text-lg md:text-xl font-medium mb-3 tracking-wide">
                  व्यापार को आसान बनाएं
                </p>
              </FadeIn>

              <FadeIn delay={0.2}>
                <h1 className="font-heading text-[40px] md:text-[56px] font-extrabold leading-[1.1] tracking-tight mb-5 text-white">
                  AI-Powered Import &amp; Export Platform for India
                </h1>
              </FadeIn>

              <FadeIn delay={0.35}>
                <div className="text-white/80 text-[16px] md:text-[18px] max-w-xl mb-3 leading-relaxed h-7">
                  <TypewriterText
                    texts={[
                      'Find HS codes in 30 seconds, not 3 hours',
                      'Calculate customs duty with BCD + IGST + SWS',
                      'Verify export documents against 150+ rules',
                      'Find verified buyers in 200+ countries',
                      'Hindi & English — दोनों भाषाओं में',
                    ]}
                    className="text-white/80"
                  />
                </div>
              </FadeIn>

              <FadeIn delay={0.45}>
                <p className="text-white/60 text-[14px] mb-10 max-w-lg">
                  10 AI tools. Verified marketplace. Hindi &amp; English support.
                  The only Indian trade platform using UN-verified official customs data.
                </p>
              </FadeIn>

              <FadeIn delay={0.55}>
                <div className="flex gap-4 justify-center lg:justify-start flex-wrap">
                  <Link href="/register" className="bg-[#F5BA31] hover:bg-[#e5ab20] text-white px-8 py-3.5 rounded-lg font-bold text-[15px] transition-all shadow-md flex items-center gap-2">
                    Start Free <ArrowRight size={18} />
                  </Link>
                  <a href="#tools" className="bg-transparent text-white px-8 py-3.5 rounded-lg font-bold text-[15px] border-2 border-white/40 hover:border-white/70 hover:bg-white/10 transition-all flex items-center gap-2">
                    See All Tools
                  </a>
                </div>
              </FadeIn>

              {/* Social proof */}
              <FadeIn delay={0.7}>
                <div className="mt-12 flex items-center justify-center lg:justify-start gap-3 flex-wrap">
                  <div className="flex -space-x-2">
                    {['bg-blue-400', 'bg-amber-400', 'bg-emerald-400', 'bg-yellow-400', 'bg-purple-400'].map((bg, i) => (
                      <div key={i} className={`w-8 h-8 rounded-full ${bg} border-2 border-white flex items-center justify-center text-white text-xs font-bold`}>
                        {String.fromCharCode(65 + i)}
                      </div>
                    ))}
                  </div>
                  <div className="text-[14px] text-white/70">
                    Trusted by <span className="text-white font-semibold">8,000+</span> traders across India
                  </div>
                </div>
              </FadeIn>
            </div>

            {/* Hero 3D illustration -- desktop only */}
            <FadeIn delay={0.4} className="flex-shrink-0 hidden lg:block">
              <motion.div
                animate={{ y: [0, -12, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              >
                <Image
                  src="/icons/3d/hero-landing.png"
                  alt="TradeAI 3D Hero"
                  width={400}
                  height={400}
                  className="drop-shadow-2xl object-contain"
                  priority
                />
              </motion.div>
            </FadeIn>
          </div>

          {/* Stats strip */}
          <FadeIn delay={0.8}>
            <div className="mt-16 pt-8 border-t border-white/20 flex justify-center gap-10 md:gap-20 flex-wrap">
              {[
                { num: '8L+', label: 'Queries Processed' },
                { num: '200+', label: 'Countries Covered' },
                { num: '10', label: 'AI Tools' },
                { num: '<30s', label: 'Avg Response' },
              ].map((s) => (
                <div key={s.label} className="text-center">
                  <span className="font-heading text-[28px] md:text-[32px] font-extrabold text-white block">{s.num}</span>
                  <span className="text-[12px] text-white/60 mt-1 block">{s.label}</span>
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
      <section className="relative z-10 py-[80px] bg-white">
        <div className="max-w-[1200px] mx-auto px-6">
          <FadeIn className="text-center mb-14">
            <span className="text-[#2563EB] text-[13px] font-bold tracking-wider uppercase">Why Traders Switch</span>
            <h2 className="font-heading text-[32px] md:text-[44px] font-extrabold mt-3 text-[#1E293B]">Manual Process vs TradeAI</h2>
            <p className="text-[#64748B] mt-4 max-w-lg mx-auto text-[15px]">Stop wasting hours on manual work. Let AI handle the complexity.</p>
          </FadeIn>

          <div className="grid md:grid-cols-2 gap-8 max-w-[900px] mx-auto">
            {/* Without */}
            <ScrollReveal>
              <div className="rounded-2xl border border-red-200 bg-red-50 p-7">
                <div className="flex items-center gap-2 mb-6">
                  <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center">
                    <XCircle size={18} className="text-red-500" />
                  </div>
                  <h3 className="font-heading font-bold text-[18px] text-red-600">Without TradeAI</h3>
                </div>
                <ul className="space-y-4">
                  {painPoints.map((p, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <XCircle size={16} className="text-red-400 mt-0.5 flex-shrink-0" />
                      <span className="text-[#64748B] text-[14px]">{p.without}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </ScrollReveal>

            {/* With */}
            <ScrollReveal delay={0.15}>
              <div className="rounded-2xl border border-green-200 bg-green-50 p-7">
                <div className="flex items-center gap-2 mb-6">
                  <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                    <CheckCircle size={18} className="text-green-600" />
                  </div>
                  <h3 className="font-heading font-bold text-[18px] text-green-700">With TradeAI</h3>
                </div>
                <ul className="space-y-4">
                  {painPoints.map((p, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <CheckCircle size={16} className="text-green-500 mt-0.5 flex-shrink-0" />
                      <span className="text-[#1E293B] text-[14px]">{p.with}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* ===================== 10 TOOLS ===================== */}
      <section id="tools" className="relative z-10 py-[80px] bg-[#FAF9F5]">
        <div className="max-w-[1200px] mx-auto px-6">
          <FadeIn className="text-center mb-16">
            <span className="text-[#2563EB] text-[13px] font-bold tracking-wider uppercase">10 AI-Powered Tools</span>
            <h2 className="font-heading text-[32px] md:text-[44px] font-extrabold mt-3 text-[#1E293B]">Everything You Need to Trade</h2>
            <p className="text-[#64748B] mt-4 max-w-lg mx-auto text-[15px]">From classification to compliance -- every tool an Indian trader needs, powered by AI.</p>
          </FadeIn>

          {toolCategories.map((cat) => (
            <div key={cat.category} className="mb-10 last:mb-0">
              <ScrollReveal>
                <h3 className="text-[#64748B] text-[13px] font-bold tracking-wider uppercase mb-5 flex items-center gap-2">
                  <span className="w-8 h-px bg-gray-300" />
                  {cat.category}
                  {cat.category === 'Expert Tools' && (
                    <span className="text-[10px] font-bold tracking-wider px-2 py-0.5 rounded-full bg-[#2563EB]/10 text-[#2563EB] border border-[#2563EB]/20">PRO</span>
                  )}
                </h3>
              </ScrollReveal>
              <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 gap-4" staggerDelay={0.08}>
                {cat.tools.map((tool) => (
                  <StaggerItem key={tool.name}>
                    <Link href={`/tool/${tool.slug}`} className="no-underline">
                      <HoverScale>
                        <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm hover:shadow-md hover:border-[#2563EB]/30 transition-all cursor-pointer h-full flex items-start gap-4">
                          <Image
                            src={tool3dIcons[tool.slug] || '/icons/3d/hscode-search.png'}
                            alt={tool.name}
                            width={toolIconSize[tool.slug] || 48}
                            height={toolIconSize[tool.slug] || 48}
                            className="flex-shrink-0 object-contain"
                          />
                          <div className="flex-1 min-w-0">
                            <h4 className="font-heading font-bold text-[15px] text-[#1E293B] mb-1 flex items-center gap-2">
                              {tool.name}
                              {'badge' in tool && tool.badge && (
                                <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#2563EB] text-white tracking-wide">{tool.badge as string}</span>
                              )}
                            </h4>
                            <p className="text-[#64748B] text-[13px] leading-relaxed">{tool.desc}</p>
                          </div>
                          <ChevronRight size={16} className="text-gray-400 mt-1 flex-shrink-0" />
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
      <section className="relative z-10 py-[80px] bg-white">
        <div className="max-w-[1200px] mx-auto px-6">
          <FadeIn className="text-center mb-16">
            <span className="text-[#2563EB] text-[13px] font-bold tracking-wider uppercase">Simple Process</span>
            <h2 className="font-heading text-[32px] md:text-[44px] font-extrabold mt-3 text-[#1E293B]">How TradeAI Works</h2>
          </FadeIn>

          <StaggerContainer className="grid grid-cols-1 md:grid-cols-4 gap-8" staggerDelay={0.15}>
            {[
              { step: '01', image: '/icons/3d/kyc-verify.png', title: 'Verify', desc: 'Register with GST + IEC for trusted trader badge' },
              { step: '02', image: '/icons/3d/tradeguide-bot.png', title: 'Ask AI', desc: 'Describe your query in Hindi or English' },
              { step: '03', image: '/icons/3d/trade-intel.png', title: 'Get Results', desc: 'AI analyses CBIC, DGFT, RBI data in 30 seconds' },
              { step: '04', image: '/icons/3d/buyer-finder.png', title: 'Trade', desc: 'Connect with verified buyers and start trading' },
            ].map((item) => (
              <StaggerItem key={item.step}>
                <div className="text-center">
                  <div className="w-16 h-16 rounded-2xl bg-[#2563EB]/10 border border-[#2563EB]/20 flex items-center justify-center mx-auto mb-4">
                    <Image src={item.image} alt={item.title} width={40} height={40} className="object-contain" />
                  </div>
                  <span className="text-[#2563EB] font-heading font-bold text-[13px]">{item.step}</span>
                  <h3 className="font-heading font-bold text-[18px] text-[#1E293B] mt-1 mb-2">{item.title}</h3>
                  <p className="text-[#64748B] text-[14px]">{item.desc}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* ===================== TRUSTED DATA SOURCES ===================== */}
      <section className="relative z-10 py-[80px] bg-[#FAF9F5]">
        <TrustedDataTrio />
      </section>

      {/* ===================== DASHBOARD PREVIEW ===================== */}
      <div className="relative z-10">
        <DashboardPreview />
      </div>

      {/* ===================== TRADEGUIDE HIGHLIGHT ===================== */}
      <section className="relative z-10 py-[80px] bg-white">
        <div className="max-w-[1200px] mx-auto px-6">
          <FadeIn>
            <div className="bg-white rounded-2xl p-8 md:p-12 border border-gray-200 shadow-sm">
              <div className="grid md:grid-cols-2 gap-12 items-center">
                <FadeIn direction="left" delay={0.2}>
                  <div>
                    <span className="text-[#2563EB] text-[13px] font-bold tracking-wider uppercase">TradeGuide AI</span>
                    <h2 className="font-heading text-[32px] md:text-[40px] font-extrabold mt-3 text-[#1E293B]">Your Personal Export Guide</h2>
                    <p className="text-[#64748B] mt-4 leading-relaxed text-[15px]">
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
                            <CheckCircle size={16} className="text-green-500 flex-shrink-0" />
                            <span className="text-[#1E293B] text-[14px]">{f}</span>
                          </div>
                        </FadeIn>
                      ))}
                    </div>
                    <div className="inline-block mt-8">
                      <Link href="/tradeguide" className="inline-flex items-center gap-2 bg-[#2563EB] hover:bg-[#1d4ed8] text-white px-6 py-3 rounded-lg font-bold text-[14px] transition-all shadow-sm">
                        Try TradeGuide Free <ChevronRight size={18} />
                      </Link>
                    </div>
                  </div>
                </FadeIn>

                <FadeIn direction="right" delay={0.3}>
                  <div className="bg-gray-50 rounded-2xl border border-gray-200 p-6 font-mono text-sm">
                    <div className="flex items-center gap-2 mb-4 text-[#64748B] text-xs">
                      <MessageCircle size={14} />
                      TradeGuide AI Chat
                      <span className="ml-auto w-2 h-2 bg-green-500 rounded-full" style={{ animation: 'pulse-dot 2s infinite' }} />
                    </div>
                    <div className="space-y-3">
                      <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.5 }}
                        className="bg-[#2563EB]/10 rounded-xl rounded-br-none p-3 text-[#1E293B] max-w-[80%] ml-auto text-xs md:text-sm"
                      >
                        Mujhe cotton shirts export karne hain Germany ko
                      </motion.div>
                      <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.8 }}
                        className="bg-gray-100 rounded-xl rounded-bl-none p-3 text-[#1E293B] max-w-[85%] text-xs md:text-sm"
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
                        className="flex items-center gap-1 text-[#64748B]"
                      >
                        <span className="w-1.5 h-1.5 bg-green-500 rounded-full" style={{ animation: 'pulse-dot 1s infinite' }} />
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
      <section className="relative z-10 py-[80px] bg-[#FAF9F5]">
        <div className="max-w-[1200px] mx-auto px-6 text-center">
          <FadeIn>
            <span className="text-[#2563EB] text-[13px] font-bold tracking-wider uppercase">Trust &amp; Security</span>
            <h2 className="font-heading text-[32px] md:text-[44px] font-extrabold mt-3 text-[#1E293B]">Built on Verified Data</h2>
            <p className="text-[#64748B] mt-4 max-w-lg mx-auto text-[15px]">Every result includes confidence scores, data sources, and timestamps. No black boxes.</p>
          </FadeIn>

          <StaggerContainer className="grid grid-cols-2 md:grid-cols-3 gap-5 mt-12" staggerDelay={0.1}>
            {trustItems.map((t) => (
              <StaggerItem key={t.title}>
                <HoverScale>
                  <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 text-center hover:shadow-md transition-shadow">
                    <Image src={t.icon} alt={t.title} width={56} height={56} className="mx-auto object-contain" />
                    <h3 className="font-heading font-bold text-[#1E293B] mt-3 mb-1 text-[14px] md:text-[15px]">{t.title}</h3>
                    <p className="text-[#64748B] text-[12px]">{t.desc}</p>
                  </div>
                </HoverScale>
              </StaggerItem>
            ))}
          </StaggerContainer>

          <ScrollReveal delay={0.3}>
            <Link href="/trust" className="inline-flex items-center gap-2 text-[#2563EB] text-[14px] font-medium mt-8 hover:underline">
              Learn more about our security <ArrowRight size={14} />
            </Link>
          </ScrollReveal>
        </div>
      </section>

      {/* ===================== PRICING PREVIEW ===================== */}
      <section className="relative z-10 py-[80px] bg-white">
        <div className="max-w-[1200px] mx-auto px-6">
          <FadeIn className="text-center mb-14">
            <span className="text-[#2563EB] text-[13px] font-bold tracking-wider uppercase">Simple Pricing</span>
            <h2 className="font-heading text-[32px] md:text-[44px] font-extrabold mt-3 text-[#1E293B]">Start Free, Scale as You Grow</h2>
            <p className="text-[#64748B] mt-4 text-[15px]">No hidden fees. Cancel anytime. Starter is just {'\u20B9'}33/day.</p>
          </FadeIn>

          <StaggerContainer className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-[960px] mx-auto" staggerDelay={0.1}>
            {pricingPlans.map((plan) => (
              <StaggerItem key={plan.name}>
                <HoverScale scale={1.03}>
                  <div className={`relative rounded-2xl p-7 border-2 transition-all h-full bg-white ${
                    plan.popular
                      ? 'border-[#2563EB] shadow-lg'
                      : 'border-gray-200 shadow-sm'
                  }`}>
                    {plan.popular && (
                      <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-[#2563EB] text-white text-[11px] font-bold px-4 py-1 rounded-full flex items-center gap-1 shadow-md">
                        <Star size={12} /> Most Popular
                      </div>
                    )}
                    <h3 className="font-heading font-bold text-[20px] text-[#1E293B]">{plan.name}</h3>
                    <div className="mt-3 mb-6">
                      <span className="font-heading text-[40px] font-extrabold text-[#1E293B]">{plan.price}</span>
                      <span className="text-[#64748B] text-[14px] ml-1">{plan.period}</span>
                    </div>
                    <ul className="space-y-3 mb-7">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-start gap-2 text-[14px] text-[#64748B]">
                          <CheckCircle size={15} className="text-green-500 flex-shrink-0 mt-0.5" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                    <Link href="/register" className={`block text-center py-3 rounded-lg font-bold text-[14px] transition-all ${
                      plan.popular
                        ? 'bg-[#2563EB] hover:bg-[#1d4ed8] text-white shadow-md'
                        : 'bg-gray-100 hover:bg-gray-200 text-[#1E293B] border border-gray-200'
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
              <Link href="/pricing" className="inline-flex items-center gap-2 text-[#2563EB] text-[14px] font-medium hover:underline">
                Compare all plans &amp; features <ArrowRight size={14} />
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* ===================== FAQ PREVIEW ===================== */}
      <section className="relative z-10 py-[80px] bg-[#FAF9F5]">
        <div className="max-w-[720px] mx-auto px-6">
          <FadeIn className="text-center mb-12">
            <span className="text-[#2563EB] text-[13px] font-bold tracking-wider uppercase">FAQ</span>
            <h2 className="font-heading text-[32px] md:text-[40px] font-extrabold mt-3 text-[#1E293B]">Common Questions</h2>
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
              <Link href="/faq" className="inline-flex items-center gap-2 text-[#2563EB] text-[14px] font-medium hover:underline">
                See all 20+ FAQs <ArrowRight size={14} />
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* ===================== FINAL CTA ===================== */}
      <section className="relative z-10 py-[80px] bg-[#2563EB]">
        <div className="max-w-[800px] mx-auto px-6 text-center">
          <FadeIn>
            <h2 className="font-heading text-[32px] md:text-[44px] font-extrabold text-white mb-4">Ready to Simplify Your Trade?</h2>
            <p className="text-white/70 text-[16px] mb-8 max-w-lg mx-auto">Join 8,000+ traders. Free to start, no credit card required.</p>
            <div className="flex gap-4 justify-center flex-wrap">
              <Link href="/register" className="bg-[#F5BA31] hover:bg-[#e5ab20] text-white px-8 py-3.5 rounded-lg font-bold text-[15px] transition-all shadow-md flex items-center gap-2">
                Start Free <ArrowRight size={18} />
              </Link>
              <Link href="/register/buyer" className="bg-transparent text-white px-8 py-3.5 rounded-lg font-bold text-[15px] border-2 border-white/40 hover:border-white/70 hover:bg-white/10 transition-all">
                Register as Buyer
              </Link>
            </div>
            <p className="text-white/50 text-[13px] mt-6">
              Already have an account? <Link href="/login" className="text-white/80 font-medium hover:underline">Sign In</Link>
            </p>
          </FadeIn>
        </div>
      </section>

      {/* Chat Widget */}
      <ChatWidget />

      {/* ===================== FOOTER ===================== */}
      <footer className="relative z-10 bg-[#1B1B1B] text-white py-16 px-6">
        <div className="max-w-[1200px] mx-auto grid grid-cols-2 md:grid-cols-5 gap-8">
          <div className="col-span-2 md:col-span-1">
            <LogoFull size="small" />
            <p className="text-gray-400 text-[12px] mt-3 leading-relaxed">AI-powered import/export platform for Indian traders.</p>
            <div className="flex gap-3 mt-4">
              {['LinkedIn', 'Twitter'].map((s) => (
                <span key={s} className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-gray-400 text-xs hover:bg-white/20 transition-colors cursor-pointer">
                  {s[0]}
                </span>
              ))}
            </div>
          </div>
          <div>
            <h4 className="font-heading font-bold text-white mb-4 text-[13px]">AI Tools</h4>
            <ul className="space-y-2">
              {[
                { name: 'HS Code Classifier', slug: 'hs-code-classifier' },
                { name: 'Duty Calculator', slug: 'duty-calculator' },
                { name: 'Document Checker', slug: 'document-checker' },
                { name: 'Landed Cost', slug: 'landed-cost-calculator' },
                { name: 'Buyer Finder', slug: 'buyer-finder' },
              ].map(t => (
                <li key={t.slug}><Link href={`/tool/${t.slug}`} className="text-gray-400 text-[12px] hover:text-white transition-colors">{t.name}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-heading font-bold text-white mb-4 text-[13px]">More Tools</h4>
            <ul className="space-y-2">
              {[
                { name: 'Sanctions Checker', slug: 'sanctions-checker' },
                { name: 'Freight Predictor', slug: 'freight-predictor' },
                { name: 'Packaging', slug: 'packaging-compliance' },
                { name: 'Trade Intelligence', slug: 'trade-intelligence' },
                { name: 'Trade Finance', slug: 'trade-finance' },
              ].map(t => (
                <li key={t.slug}><Link href={`/tool/${t.slug}`} className="text-gray-400 text-[12px] hover:text-white transition-colors">{t.name}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-heading font-bold text-white mb-4 text-[13px]">Resources</h4>
            <ul className="space-y-2">
              {[
                { label: 'Blog', href: '/blog' },
                { label: 'FAQ', href: '/faq' },
                { label: 'Glossary', href: '/glossary' },
                { label: 'Trust & Security', href: '/trust' },
                { label: 'Partners', href: '/partners' },
              ].map(t => (
                <li key={t.label}><Link href={t.href} className="text-gray-400 text-[12px] hover:text-white transition-colors">{t.label}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-heading font-bold text-white mb-4 text-[13px]">Company</h4>
            <ul className="space-y-2">
              {[
                { label: 'About Us', href: '/about' },
                { label: 'Pricing', href: '/pricing' },
                { label: 'Careers', href: '/careers' },
                { label: 'Contact', href: '/contact' },
                { label: 'Terms', href: '/terms' },
                { label: 'Privacy', href: '/privacy' },
              ].map(t => (
                <li key={t.label}><Link href={t.href} className="text-gray-400 text-[12px] hover:text-white transition-colors">{t.label}</Link></li>
              ))}
            </ul>
          </div>
        </div>
        <div className="max-w-[1200px] mx-auto mt-12 pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-gray-500 text-[12px]">Made in India</p>
          <p className="text-gray-500 text-[12px]">&copy; 2025 TradeAI India. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
