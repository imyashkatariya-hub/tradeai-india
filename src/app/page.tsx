'use client';

import Link from 'next/link';
import Image from 'next/image';
import dynamic from 'next/dynamic';
import { useState, useEffect } from 'react';
import { LogoFull } from '@/components/Logo';

// Lazy-load the floating chat widget so framer-motion stays out of the
// landing page's first-load JS. It mounts after the page is interactive.
const ChatWidget = dynamic(() => import('@/components/ChatWidget'), { ssr: false });
import {
  Menu, X, ChevronDown, ChevronRight, ArrowRight, CheckCircle,
  Search, Calculator, FileCheck, DollarSign, Users, Ship,
  Package, Shield, BarChart3, Landmark, Lock, Star,
  Clock, XCircle, AlertTriangle, TrendingUp, FileSearch,
  Building2, ShieldCheck, Route, Database, HelpCircle
} from 'lucide-react';

/* ─── Nav links ─── */
const toolLinks = [
  { name: 'HS Code Classifier', slug: 'hs-code-classifier' },
  { name: 'Duty Calculator', slug: 'duty-calculator' },
  { name: 'Document Checker', slug: 'document-checker' },
  { name: 'Landed Cost Calculator', slug: 'landed-cost-calculator' },
  { name: 'Buyer Finder', slug: 'buyer-finder' },
  { name: 'Sanctions Checker', slug: 'sanctions-checker' },
  { name: 'Freight Predictor', slug: 'freight-predictor' },
  { name: 'Trade Intelligence', slug: 'trade-intelligence' },
  { name: 'Trade Finance', slug: 'trade-finance' },
];

/* ─── Tool categories with icons & 3D image paths ─── */
const toolCategories = [
  {
    category: 'Classification & Compliance',
    tools: [
      { icon: Search, name: 'HS Code Classifier', desc: 'Accurate 8-digit ITC-HS codes with AI', slug: 'hs-code-classifier', img: '/icons/3d/hs-code.png' },
      { icon: FileCheck, name: 'Document Checker', desc: 'Validate export/import docs against 150+ rules', slug: 'document-checker', img: '/icons/3d/doc-checker.png' },
      { icon: Shield, name: 'Sanctions Checker', desc: 'Screen against OFAC, UN, EU & India MEA', slug: 'sanctions-checker', img: '/icons/3d/sanctions.png' },
      { icon: Package, name: 'Packaging Compliance', desc: 'Destination-specific labeling & packaging', slug: 'packaging-compliance', img: '/icons/3d/packaging.png' },
    ],
  },
  {
    category: 'Cost & Finance',
    tools: [
      { icon: Calculator, name: 'Duty Calculator', desc: 'BCD + IGST + SWS — complete breakdown', slug: 'duty-calculator', img: '/icons/3d/duty-calc.png' },
      { icon: DollarSign, name: 'Landed Cost Calculator', desc: 'Factory to warehouse cost in INR', slug: 'landed-cost-calculator', img: '/icons/3d/landed-cost.png' },
      { icon: Ship, name: 'Freight Predictor', desc: 'Live rates + 30-day trend forecast', slug: 'freight-predictor', img: '/icons/3d/freight.png' },
      { icon: Landmark, name: 'Trade Finance', desc: 'LC, DP, DA — payment method guidance', slug: 'trade-finance', img: '/icons/3d/trade-finance.png' },
    ],
  },
  {
    category: 'Market Intelligence',
    tools: [
      { icon: Users, name: 'Buyer/Supplier Finder', desc: 'AI-matched partners in 200+ countries', slug: 'buyer-finder', img: '/icons/3d/buyer-finder.png' },
      { icon: BarChart3, name: 'Trade Intelligence', desc: 'Market trends & demand forecasting', slug: 'trade-intelligence', img: '/icons/3d/trade-intel.png' },
    ],
  },
  {
    category: 'Trade Intelligence',
    tools: [
      { icon: Database, name: 'Shipment Search', desc: 'Search 600M+ India customs records by company or HS code', slug: 'shipment-search', img: '/icons/3d/trade-intel-pro.png', badge: 'NEW' },
    ],
  },
  {
    category: 'Expert Tools',
    pro: true,
    tools: [
      { icon: TrendingUp, name: 'Trade Intel Pro', desc: 'Live trade flows, competitor tracking & price benchmarks', slug: 'trade-intelligence-pro', img: '/icons/3d/trade-intel-pro.png' },
      { icon: FileSearch, name: 'Smart Doc Processor', desc: 'AI extraction & cross-validation of trade documents', slug: 'smart-doc-processor', img: '/icons/3d/smart-doc.png' },
      { icon: Building2, name: 'ICEGATE & DGFT Hub', desc: 'Shipping bill tracking, IEC dashboard & notifications', slug: 'icegate-dgft', img: '/icons/3d/icegate.png' },
      { icon: ShieldCheck, name: 'Compliance Dashboard', desc: 'Health score, deadlines & regulatory impact alerts', slug: 'compliance-dashboard', img: '/icons/3d/compliance.png' },
      { icon: Route, name: 'Supply Chain Optimizer', desc: 'Port comparison, shipping rates & cost savings', slug: 'supply-chain', img: '/icons/3d/supply-chain.png' },
    ],
  },
];

const painPoints = [
  { without: 'Spend 3+ hours searching HS codes manually', with: 'Get accurate HS codes in 30 seconds' },
  { without: 'Guess customs duty — costly surprises at port', with: 'Exact BCD + IGST + SWS breakdown instantly' },
  { without: 'Document mistakes → customs rejection', with: 'AI checks 150+ rules before you ship' },
  { without: 'No idea about buyer markets or trends', with: 'AI finds verified buyers in 200+ countries' },
];

const dataSources = [
  { name: 'UN Comtrade', desc: 'Official United Nations trade statistics covering 200+ countries' },
  { name: 'CBIC', desc: 'Central Board of Indirect Customs — official Indian tariff schedule' },
  { name: 'DGFT', desc: 'Directorate General of Foreign Trade — export/import policy data' },
  { name: 'RBI', desc: 'Reserve Bank of India — live exchange rates and FEMA guidelines' },
  { name: 'WCO', desc: 'World Customs Organization — harmonized system nomenclature' },
];

const trustItems = [
  { icon: '/icons/3d/compliance-shield.png', title: 'DPDPA Compliant', desc: 'Full compliance with India\'s data protection law' },
  { icon: '/icons/3d/trust-lock.png', title: '256-bit Encryption', desc: 'Bank-grade encryption on all data' },
  { icon: '/icons/3d/document-folder.png', title: 'CBIC Data', desc: 'Official customs tariff data source' },
  { icon: '/icons/3d/kyc-verify.png', title: 'GST & IEC Verified', desc: 'Government API verified traders' },
  { icon: '/icons/3d/data-chart.png', title: 'Confidence Scores', desc: 'Every result rated for accuracy' },
  { icon: '/icons/3d/trust-privacy.png', title: 'No Data Stored', desc: 'Queries deleted after processing' },
];

const pricingPlans = [
  { name: 'Free', price: '₹0', period: 'forever', features: ['10 AI queries/month', 'Basic HS code lookup', 'Basic duty calculator', 'Community support'], cta: 'Start Free', popular: false },
  { name: 'Starter', price: '₹999', period: '/month', features: ['Unlimited AI queries', 'All 10 basic tools', 'Document checker', 'Email support', 'PDF reports'], cta: 'Get Started', popular: false },
  { name: 'Pro', price: '₹2,999', period: '/month', features: ['Everything in Starter', '5 Expert tools', 'TradeGuide AI assistant', 'Priority support', 'API access'], cta: 'Go Pro', popular: true },
];

const homeFaqs = [
  { q: 'Is TradeAI really free to start?', a: 'Yes! Our Free plan gives you 10 AI queries per month with no credit card required. Upgrade to Starter (₹999/mo) or Pro (₹2,999/mo) when you need more.' },
  { q: 'How accurate are the HS code classifications?', a: 'Our AI is trained on CBIC and WCO data and achieves 95%+ accuracy on standard product classifications. Every result includes a confidence score so you know how reliable it is.' },
  { q: 'Does TradeAI support Hindi language?', a: 'Haan bilkul! TradeGuide AI fully supports Hindi and Hinglish queries. You can ask questions in Hindi, English, or mix both — the AI understands all three.' },
  { q: 'Is my trade data secure?', a: 'Absolutely. We use 256-bit encryption, don\'t store your query data after processing, and comply with India\'s DPDPA (Digital Personal Data Protection Act). Your trade secrets stay yours.' },
  { q: 'Do I need an IEC to use TradeAI?', a: 'No! You can use all AI tools without an IEC. However, having an IEC and GSTIN unlocks the verified trader badge and marketplace features.' },
];

const tickerItems = ['CHA Partners', 'Freight Partners', 'DGFT Registered', 'Bank Verified', 'Powered by Claude AI', '256-bit Encrypted', 'Made in India'];

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add('visible');
        });
      },
      { threshold: 0.12 },
    );
    document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
    const handleScroll = () => setScrolled(window.scrollY > 80);
    window.addEventListener('scroll', handleScroll);
    return () => { observer.disconnect(); window.removeEventListener('scroll', handleScroll); };
  }, []);

  return (
    <div className="min-h-screen" style={{ fontFamily: "'Inter', sans-serif" }}>
      {/* ═══════════════════ NAVBAR ═══════════════════ */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white shadow-[0_2px_20px_rgba(0,0,0,0.08)]' : 'bg-transparent'}`}>
        <div className="max-w-7xl mx-auto flex items-center justify-between px-6 md:px-10 h-[64px]">
          <Link href="/" className="no-underline shrink-0"><LogoFull /></Link>
          <div className="hidden md:flex items-center gap-8">
            <div className="relative" onMouseEnter={() => setToolsOpen(true)} onMouseLeave={() => setToolsOpen(false)}>
              <button className={`text-[15px] font-medium transition-colors flex items-center gap-1.5 ${scrolled ? 'text-[#373737] hover:text-[#111]' : 'text-white/90 hover:text-white'}`}>
                Tools <ChevronDown size={14} className={`transition-transform duration-200 ${toolsOpen ? 'rotate-180' : ''}`} />
              </button>
              {toolsOpen && (
                <div className="absolute top-full left-1/2 -translate-x-1/2 pt-2 w-60">
                  <div className="bg-white rounded-xl border border-[#E8E8E8] p-1.5 shadow-lg">
                    {toolLinks.map((tool) => (
                      <Link key={tool.slug} href={`/tool/${tool.slug}`} className="block px-3 py-2.5 text-[14px] text-[#555] hover:text-[#111] hover:bg-[#F7F7F7] rounded-lg transition-colors">{tool.name}</Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
            {[{ label: 'For Buyers', href: '/register/buyer' }, { label: 'Pricing', href: '/pricing' }, { label: 'Login', href: '/login' }].map((l) => (
              <Link key={l.label} href={l.href} className={`text-[15px] font-medium transition-colors ${scrolled ? 'text-[#373737] hover:text-[#111]' : 'text-white/90 hover:text-white'}`}>{l.label}</Link>
            ))}
          </div>
          <div className="hidden md:block">
            <Link href="/register" className="bg-[#FFC107] hover:bg-[#FFB300] text-[#1A1A1A] font-bold text-[15px] px-6 py-2.5 rounded-md transition-colors">Start Free</Link>
          </div>
          <button className={`md:hidden p-2 rounded-lg transition-colors ${scrolled ? 'text-[#373737]' : 'text-white'}`} onClick={() => setMobileMenuOpen(!mobileMenuOpen)} aria-label="Toggle menu">
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 bg-white pt-[72px] px-6 md:hidden overflow-y-auto">
          <div className="flex flex-col gap-1 py-4">
            <p className="text-[#999] text-[11px] uppercase tracking-widest font-semibold mb-2 px-3">AI Tools</p>
            {toolLinks.map((tool) => (
              <Link key={tool.slug} href={`/tool/${tool.slug}`} className="text-[#373737] text-[15px] px-3 py-2.5 rounded-lg hover:bg-[#F7F7F7]" onClick={() => setMobileMenuOpen(false)}>{tool.name}</Link>
            ))}
            <div className="h-px bg-[#E8E8E8] my-3" />
            <Link href="/pricing" className="text-[#373737] text-[16px] font-medium px-3 py-2.5" onClick={() => setMobileMenuOpen(false)}>Pricing</Link>
            <Link href="/login" className="text-[#373737] text-[16px] font-medium px-3 py-2.5" onClick={() => setMobileMenuOpen(false)}>Login</Link>
            <Link href="/register" className="bg-[#FFC107] hover:bg-[#FFB300] text-[#1A1A1A] font-bold text-[15px] px-6 py-3 rounded-md text-center mt-2" onClick={() => setMobileMenuOpen(false)}>Start Free</Link>
          </div>
        </div>
      )}

      {/* ═══════════════════ SECTION 1 — HERO ═══════════════════ */}
      <section className="zoho-hero relative overflow-hidden">
        {/* Concentric rings */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none" style={{ top: '20%' }}>
          {[400, 550, 700].map((s, i) => (<div key={i} className="absolute rounded-full border" style={{ width: s, height: s, borderColor: 'rgba(255,255,255,0.05)' }} />))}
        </div>

        <div className="max-w-7xl mx-auto px-6 pt-[130px] pb-[80px] relative z-10">
          <div className="flex flex-col lg:flex-row items-center gap-12">
            {/* Left content */}
            <div className="flex-1 text-center lg:text-left">
              <p className="text-[#FFC107] text-lg font-medium mb-3 tracking-wide zoho-heading" style={{ animation: 'fadeUp 0.8s ease forwards' }}>व्यापार को आसान बनाएं</p>
              <h1 className="zoho-heading text-white leading-[1.1] mb-5" style={{ fontSize: 'clamp(40px, 5vw, 56px)', animation: 'fadeUp 0.8s ease 0.15s forwards', opacity: 0 }}>
                AI-Powered Import &amp; Export Platform for India
              </h1>
              <p className="text-white/60 text-[14px] mb-8 max-w-lg" style={{ animation: 'fadeUp 0.8s ease 0.3s forwards', opacity: 0 }}>
                10 AI tools. Verified marketplace. Hindi &amp; English support.
                The only Indian trade platform using UN-verified official customs data.
              </p>

              {/* CTA Buttons */}
              <div className="flex gap-4 justify-center lg:justify-start flex-wrap" style={{ animation: 'fadeUp 0.8s ease 0.4s forwards', opacity: 0 }}>
                <Link href="/register" className="inline-flex items-center gap-2 bg-[#FFC107] hover:bg-[#FFB300] text-[#1A1A1A] font-bold rounded-md transition-colors" style={{ padding: '14px 32px', fontFamily: 'Sora' }}>
                  Start Free <ArrowRight size={18} />
                </Link>
                <a href="#tools" className="inline-flex items-center gap-2 bg-transparent text-white border-2 border-white rounded-md font-bold hover:bg-white/10 transition-colors" style={{ padding: '14px 32px', fontFamily: 'Sora' }}>
                  See All Tools
                </a>
              </div>

              {/* Social proof */}
              <div className="mt-10 flex items-center justify-center lg:justify-start gap-3 flex-wrap" style={{ animation: 'fadeUp 0.8s ease 0.55s forwards', opacity: 0 }}>
                <div className="flex -space-x-2">
                  {['bg-blue-400', 'bg-amber-400', 'bg-emerald-400', 'bg-yellow-400', 'bg-purple-400'].map((bg, i) => (
                    <div key={i} className={`w-8 h-8 rounded-full ${bg} border-2 border-white flex items-center justify-center text-white text-xs font-bold`}>{String.fromCharCode(65 + i)}</div>
                  ))}
                </div>
                <span className="text-[14px] text-white/70">Trusted by <span className="text-white font-semibold">8,000+</span> traders across India</span>
              </div>
            </div>

            {/* Right — Hero image with floating peek cards */}
            <div className="flex-shrink-0 hidden lg:block relative" style={{ animation: 'slideUp 1s ease 0.3s forwards', opacity: 0 }}>
              <div style={{ animation: 'float 4s ease-in-out infinite' }}>
                <Image src="/icons/3d/hero-landing.png" alt="TradeAI India Platform" width={480} height={480} className="drop-shadow-2xl object-contain" priority />
              </div>
              {/* Floating peek cards */}
              <div className="absolute -left-16 top-8 bg-white rounded-xl p-3 shadow-[0_8px_32px_rgba(0,0,0,0.2)]" style={{ animation: 'floatGentle 4s ease-in-out infinite' }}>
                <p className="text-[11px] text-[#6B7280]">🔍 HS Queries Today</p>
                <p className="text-[#1565C0] font-bold text-lg">1,247</p>
                <p className="text-[10px] text-green-500">↑ 12% vs yesterday</p>
              </div>
              <div className="absolute -right-12 bottom-20 bg-white rounded-xl p-3 shadow-[0_8px_32px_rgba(0,0,0,0.2)]" style={{ animation: 'floatDeep 5s ease-in-out infinite 0.5s' }}>
                <p className="text-[11px] text-[#6B7280]">✅ Compliance Score</p>
                <p className="text-[#1565C0] font-bold text-lg">94%</p>
                <p className="text-[10px] text-green-500">Excellent</p>
              </div>
            </div>
          </div>

          {/* Stats strip */}
          <div className="mt-14 pt-8 border-t border-white/15 flex justify-center gap-4 md:gap-6 flex-wrap" style={{ animation: 'fadeUp 0.8s ease 0.7s forwards', opacity: 0 }}>
            {[{ num: '8L+', label: 'Queries Processed' }, { num: '200+', label: 'Countries Covered' }, { num: '10', label: 'AI Tools' }, { num: '<30s', label: 'Avg Response' }].map((s) => (
              <div key={s.label} className="text-center rounded-lg px-5 py-3" style={{ background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.2)' }}>
                <span className="zoho-heading text-[24px] md:text-[28px] text-white block">{s.num}</span>
                <span className="text-[11px] text-white/60 block">{s.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════ SECTION 2 — TRUST TICKER ═══════════════════ */}
      <section style={{ background: '#0D0D0D' }} className="py-16 px-6">
        <div className="max-w-6xl mx-auto">
          {/* Migration Banner */}
          <div className="reveal rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-center gap-6 mb-10" style={{ background: '#FEF9EC' }}>
            <svg width="50" height="50" viewBox="0 0 60 60" fill="none" className="shrink-0">
              <path d="M10 50L55 30L10 10L10 25L40 30L10 35Z" stroke="#1565C0" strokeWidth="2" fill="rgba(21,101,192,0.1)" />
              <path d="M12 28L35 30" stroke="#1565C0" strokeWidth="1.5" strokeDasharray="3 3" />
            </svg>
            <div className="flex-1 text-center md:text-left">
              <p className="text-[#1A1A1A] font-bold text-lg">Already using spreadsheets or manual methods?</p>
              <p className="text-[#6B7280] text-sm mt-1">Switch to TradeAI India in minutes. Import your HS codes, shipment data, and buyer contacts instantly.</p>
            </div>
            <Link href="/contact" className="text-[#1565C0] font-semibold text-sm hover:underline shrink-0 flex items-center gap-1">Contact us ▶</Link>
          </div>

          {/* Ticker */}
          <div className="overflow-hidden relative">
            <div className="absolute left-0 top-0 bottom-0 w-16 bg-gradient-to-r from-[#0D0D0D] to-transparent z-10 pointer-events-none" />
            <div className="absolute right-0 top-0 bottom-0 w-16 bg-gradient-to-l from-[#0D0D0D] to-transparent z-10 pointer-events-none" />
            <div className="ticker-track">
              {[...tickerItems, ...tickerItems].map((item, i) => (
                <span key={i} className="text-white/70 text-sm font-medium whitespace-nowrap flex items-center gap-3">
                  {item} <span className="text-[#1565C0]">•</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════ SECTION 3 — DATA SOURCES ═══════════════════ */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="reveal text-center mb-14">
            <span className="text-[#1565C0] text-[12px] font-semibold tracking-[0.15em] uppercase" style={{ fontFamily: 'Sora' }}>POWERED BY OFFICIAL DATA</span>
            <h2 className="zoho-heading text-[#1A1A1A] text-[36px] md:text-[44px] mt-3">Verified Government Sources</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {dataSources.map((src) => (
              <div key={src.name} className="reveal border border-[#E5E7EB] rounded-xl p-5 bg-white text-center hover:border-[#1565C0] hover:shadow-[0_4px_20px_rgba(21,101,192,0.1)] hover:-translate-y-0.5 transition-all cursor-default">
                <h4 className="text-[#1A1A1A] font-bold text-sm mb-1">{src.name}</h4>
                <p className="text-[#6B7280] text-[11px] leading-relaxed">{src.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════ SECTION 4 — MANUAL vs TRADEAI ═══════════════════ */}
      <section style={{ background: '#0D0D0D' }} className="py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="reveal text-center mb-14">
            <span className="text-[#FFC107] text-[12px] font-semibold tracking-[0.15em] uppercase">USER FAVORITES</span>
            <h2 className="zoho-heading text-white text-[36px] md:text-[44px] mt-3">Manual Process vs TradeAI</h2>
            <p className="text-white/50 mt-4 max-w-lg mx-auto text-[15px]">Stop wasting hours on manual work. Let AI handle the complexity.</p>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="reveal rounded-2xl p-8" style={{ background: '#1A0808', border: '1px solid #3D1515' }}>
              <div className="flex items-center gap-2 mb-6">
                <XCircle size={20} className="text-red-400" />
                <h3 className="zoho-heading text-red-400 text-lg">Without TradeAI</h3>
              </div>
              <ul className="space-y-4">
                {painPoints.map((p, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <XCircle size={15} className="text-red-400/60 mt-0.5 flex-shrink-0" />
                    <span className="text-[#FCA5A5] text-[14px]">{p.without}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="reveal rounded-2xl p-8" style={{ background: '#081A0E', border: '1px solid #153D1E' }}>
              <div className="flex items-center gap-2 mb-6">
                <CheckCircle size={20} className="text-green-400" />
                <h3 className="zoho-heading text-green-400 text-lg">With TradeAI</h3>
              </div>
              <ul className="space-y-4">
                {painPoints.map((p, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <CheckCircle size={15} className="text-green-400/60 mt-0.5 flex-shrink-0" />
                    <span className="text-[#6EE7B7] text-[14px]">{p.with}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════ SECTION 5 — 10 AI TOOLS ═══════════════════ */}
      <section id="tools" className="py-20 px-6 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="reveal text-center mb-14">
            <span className="text-[#1565C0] text-[12px] font-semibold tracking-[0.15em] uppercase" style={{ fontFamily: 'Sora' }}>SPOTLIGHT</span>
            <h2 className="zoho-heading text-[#1A1A1A] text-[36px] md:text-[44px] mt-3">Everything You Need to Trade</h2>
            <p className="text-[#6B7280] mt-4 max-w-lg mx-auto text-[15px]">From classification to compliance — every tool an Indian trader needs, powered by AI.</p>
          </div>

          {toolCategories.map((cat) => (
            <div key={cat.category} className="mb-10 last:mb-0">
              <h3 className="reveal text-[#6B7280] text-[13px] font-bold tracking-wider uppercase mb-5 flex items-center gap-2">
                <span className="w-8 h-px bg-gray-300" />
                {cat.category}
                {cat.pro && <span className="text-[10px] font-bold tracking-wider px-2 py-0.5 rounded" style={{ background: 'linear-gradient(135deg,#FFC107,#FF8C00)', color: '#1A1A1A' }}>PRO</span>}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {cat.tools.map((tool) => (
                  <Link key={tool.name} href={`/tool/${tool.slug}`} className="no-underline">
                    <div className="reveal feature-card bg-white rounded-2xl p-6 border border-[#E5E7EB] flex items-start gap-4 h-full">
                      <Image src={tool.img} alt={tool.name} width={56} height={56} className="flex-shrink-0 object-contain" />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-[15px] text-[#1A1A1A] mb-1 flex items-center gap-2">
                          {tool.name}
                          {'badge' in tool && tool.badge && <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#1565C0] text-white">{tool.badge as string}</span>}
                        </h4>
                        <p className="text-[#6B7280] text-[13px] leading-relaxed">{tool.desc}</p>
                      </div>
                      <ChevronRight size={16} className="text-gray-400 mt-1 flex-shrink-0" />
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ═══════════════════ SECTION 6 — HOW IT WORKS ═══════════════════ */}
      <section style={{ background: '#0D0D0D' }} className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="reveal text-center mb-14">
            <span className="text-[#FFC107] text-[12px] font-semibold tracking-[0.15em] uppercase">SIMPLE PROCESS</span>
            <h2 className="zoho-heading text-white text-[36px] md:text-[44px] mt-3">How TradeAI Works</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              { step: '01', img: '/icons/3d/kyc-verify.png', title: 'Verify', desc: 'Register with GST + IEC for trusted trader badge' },
              { step: '02', img: '/icons/3d/tradeguide-bot.png', title: 'Ask AI', desc: 'Describe your query in Hindi or English' },
              { step: '03', img: '/icons/3d/trade-intel.png', title: 'Get Results', desc: 'AI analyses CBIC, DGFT, RBI data in 30 seconds' },
              { step: '04', img: '/icons/3d/buyer-finder.png', title: 'Trade', desc: 'Connect with verified buyers and start trading' },
            ].map((item, idx) => (
              <div key={item.step} className="reveal text-center">
                <div className="rounded-2xl p-7" style={{ background: '#1A1A1A', border: '1px solid #2A2A2A' }}>
                  <div className="w-10 h-10 rounded-full mx-auto mb-4 flex items-center justify-center text-white font-bold" style={{ background: '#1565C0', fontFamily: 'Sora' }}>{item.step}</div>
                  <Image src={item.img} alt={item.title} width={48} height={48} className="mx-auto object-contain mb-3" />
                  <h3 className="zoho-heading text-white text-lg mb-2">{item.title}</h3>
                  <p className="text-white/50 text-[13px]">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════ SECTION 7 — DASHBOARD PREVIEW ═══════════════════ */}
      <section className="pt-24 pb-20 px-6" style={{ background: '#141418' }}>
        <div className="max-w-6xl mx-auto">
          <div className="reveal text-center mb-10">
            <h2 className="zoho-heading text-white text-[36px] md:text-[44px]">Your Trade Command Center</h2>
            <p className="text-white/50 text-lg mt-2">आपका ट्रेड कमांड सेंटर</p>
          </div>

          {/* Tabs */}
          <div className="flex justify-center gap-2 mb-6 flex-wrap">
            {[
              { id: 'dashboard', label: 'Dashboard Overview' },
              { id: 'hs', label: 'HS Code Lookup' },
              { id: 'duty', label: 'Duty Calculator' },
              { id: 'tradeguide', label: 'TradeGuide Chat' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className="px-5 py-2.5 rounded-lg text-sm font-semibold transition-all"
                style={{
                  background: activeTab === tab.id ? 'transparent' : 'transparent',
                  color: activeTab === tab.id ? 'white' : '#94A3B8',
                  borderBottom: activeTab === tab.id ? '2px solid #FFC107' : '2px solid transparent',
                  fontFamily: 'Sora',
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Dashboard mockup */}
          <div className="reveal max-w-[900px] mx-auto rounded-2xl overflow-hidden" style={{ boxShadow: '0 60px 120px rgba(0,0,0,0.6)', border: '1px solid rgba(255,255,255,0.08)', background: '#0F172A', animation: 'float 5s ease-in-out infinite' }}>
            {/* Browser chrome */}
            <div className="flex items-center gap-2 px-4 py-2.5" style={{ background: '#1E293B' }}>
              <span className="w-3 h-3 rounded-full" style={{ background: '#FF5F57' }} />
              <span className="w-3 h-3 rounded-full" style={{ background: '#FFBD2E' }} />
              <span className="w-3 h-3 rounded-full" style={{ background: '#28CA41' }} />
              <div className="flex-1 rounded-md px-3 py-1 mx-4 text-[#94A3B8] text-[12px]" style={{ background: '#0F172A', fontFamily: 'Inter' }}>🔒 app.tradeai.in/dashboard</div>
            </div>

            {/* TAB 1: Dashboard Overview — matches actual dashboard */}
            {activeTab === 'dashboard' && (
              <div className="flex" style={{ height: 520 }}>
                {/* Sidebar */}
                <div className="hidden md:flex flex-col w-[200px] shrink-0 py-4 px-3 border-r border-[#E5E7EB]" style={{ background: '#FFFFFF' }}>
                  <div className="flex items-center gap-2.5 mb-5 px-2">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: '#2563EB' }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><path d="M22 12h-4l-3 9L9 3l-3 9H2" /></svg>
                    </div>
                    <span className="text-[#1E293B] text-sm font-bold" style={{ fontFamily: 'Sora' }}>Trade<span style={{ color: '#2563EB' }}>AI</span></span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    {[
                      { icon: '📊', name: 'Dashboard', active: true },
                      { icon: '💬', name: 'TradeGuide AI', active: false },
                    ].map((item) => (
                      <div key={item.name} className={`px-3 py-2 text-[13px] rounded-lg flex items-center gap-2 ${item.active ? 'text-[#2563EB] font-semibold' : 'text-[#64748B]'}`} style={item.active ? { background: '#EFF6FF' } : {}}>
                        <span className="text-[12px]">{item.icon}</span> {item.name}
                      </div>
                    ))}
                  </div>
                  <div className="mt-2 mb-1 px-3 text-[10px] font-semibold text-[#94A3B8] uppercase tracking-wider">AI Tools</div>
                  <div className="flex flex-col gap-0.5">
                    {['🔍 HS Code Classifier', '💰 Duty Calculator', '📄 Document Checker', '📦 Landed Cost', '🛡️ Sanctions Checker', '🚚 Freight Predictor', '📋 Packaging Compliance', '📈 Trade Intelligence', '🌍 Market Finder'].map((item) => (
                      <div key={item} className="px-3 py-1.5 text-[12px] text-[#64748B] rounded-lg hover:bg-[#F8FAFC]">{item}</div>
                    ))}
                  </div>
                  <div className="mt-auto pt-3 border-t border-[#E5E7EB]">
                    <div className="px-3 text-[10px] font-semibold text-[#94A3B8] uppercase tracking-wider mb-2">Pro Tools 🔒</div>
                    <div className="px-3 py-1.5 text-[12px] text-[#64748B]">👥 Buyer/Supplier Finder</div>
                    <div className="mt-3 px-3 py-2 text-[12px] text-[#64748B] border-t border-[#E5E7EB] flex items-center gap-2">
                      <span>🚪</span> Sign Out
                    </div>
                  </div>
                </div>
                {/* Main content */}
                <div className="flex-1 p-5 overflow-auto" style={{ background: '#F5F6FA' }}>
                  {/* Header */}
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <div className="text-[#1E293B] font-bold text-base" style={{ fontFamily: 'Sora' }}>Dashboard</div>
                      <div className="text-[#64748B] text-[11px]">Welcome back, Yash — here&apos;s your trade activity overview</div>
                    </div>
                    <div className="flex items-center gap-1.5 bg-white rounded-lg px-2.5 py-1.5 text-[11px] font-medium text-[#1E293B]" style={{ border: '1px solid #E5E7EB' }}>
                      📊 This Month <span className="text-[#94A3B8]">▾</span>
                    </div>
                  </div>
                  {/* KPI Cards */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                    {[
                      { label: 'TOTAL QUERIES', val: '1,284', sub: 'queries processed', trend: '+23.1%', trendLabel: 'vs last period', trendColor: '#10B981', accent: '#4361EE', icon: '🔍' },
                      { label: 'HS CODE ACCURACY', val: '94.2%', sub: 'avg confidence score', trend: '+1.8%', trendLabel: 'vs last period', trendColor: '#10B981', accent: '#16a34a', icon: '📈' },
                      { label: 'DUTIES CALCULATED', val: '₹2.85Cr', sub: 'total duty value processed', trend: '', trendLabel: '12 shipments this period', trendColor: '#64748B', accent: '#d97706', icon: '₹' },
                      { label: 'COMPLIANCE SCORE', val: '87/100', sub: 'document health score', trend: '-3.0%', trendLabel: '3 alerts pending', trendColor: '#EF4444', accent: '#dc2626', icon: '🛡️' },
                    ].map((s) => (
                      <div key={s.label} className="bg-white rounded-xl p-3.5" style={{ borderLeft: `4px solid ${s.accent}`, border: '1px solid #E5E7EB', borderLeftColor: s.accent, borderLeftWidth: 4 }}>
                        <div className="flex items-start justify-between mb-1">
                          <div>
                            <div className="text-[#64748B] text-[9px] font-medium uppercase tracking-wide">{s.label}</div>
                            <div className="text-[#1E293B] font-bold text-lg leading-tight mt-1" style={{ fontFamily: 'Sora' }}>{s.val}</div>
                            <div className="text-[#64748B] text-[9px] mt-0.5">{s.sub}</div>
                          </div>
                          <div className="w-7 h-7 rounded-lg flex items-center justify-center text-[12px]" style={{ background: `${s.accent}18` }}>{s.icon}</div>
                        </div>
                        <div className="flex items-center gap-1 mt-1">
                          {s.trend && <span className="text-[10px] font-semibold" style={{ color: s.trendColor }}>{s.trend.startsWith('-') ? '↘' : '↗'} {s.trend}</span>}
                          <span className="text-[#64748B] text-[9px]">{s.trendLabel}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                  {/* Charts Row */}
                  <div className="grid grid-cols-1 md:grid-cols-[60%_40%] gap-3">
                    {/* Query Activity Chart */}
                    <div className="bg-white rounded-xl" style={{ border: '1px solid #E5E7EB' }}>
                      <div className="flex items-center justify-between px-4 py-3 border-b border-[#F1F5F9]">
                        <div className="text-[#1E293B] text-[13px] font-semibold" style={{ fontFamily: 'Sora' }}>Query Activity</div>
                        <div className="flex gap-1">
                          {['Bar', 'Line', 'Area'].map((t, i) => (
                            <span key={t} className={`px-2 py-0.5 text-[10px] rounded font-medium ${i === 0 ? 'bg-[#2563EB] text-white' : 'text-[#64748B] border border-[#E5E7EB]'}`}>{t}</span>
                          ))}
                        </div>
                      </div>
                      <div className="px-4 py-3">
                        <div className="flex items-end gap-[6px] h-[110px]">
                          {[
                            { hs: 35, duty: 20 }, { hs: 50, duty: 25 }, { hs: 30, duty: 18 },
                            { hs: 45, duty: 22 }, { hs: 38, duty: 15 }, { hs: 60, duty: 28 },
                            { hs: 55, duty: 20 },
                          ].map((d, i) => (
                            <div key={i} className="flex-1 flex gap-[2px] items-end h-full">
                              <div className="flex-1 rounded-t" style={{ height: `${d.hs}%`, background: '#2563EB' }} />
                              <div className="flex-1 rounded-t" style={{ height: `${d.duty}%`, background: '#1ABC9C' }} />
                            </div>
                          ))}
                        </div>
                        <div className="flex gap-[6px] mt-1.5">
                          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
                            <div key={d} className="flex-1 text-center text-[9px] text-[#64748B]">{d}</div>
                          ))}
                        </div>
                        <div className="flex items-center gap-4 mt-3">
                          <div className="flex items-center gap-1.5"><span className="w-3 h-2 rounded-sm" style={{ background: '#2563EB' }} /><span className="text-[10px] text-[#64748B]">HS Code Queries</span></div>
                          <div className="flex items-center gap-1.5"><span className="w-3 h-2 rounded-sm" style={{ background: '#1ABC9C' }} /><span className="text-[10px] text-[#64748B]">Duty Calculations</span></div>
                        </div>
                      </div>
                    </div>
                    {/* Tool Activity Feed */}
                    <div className="bg-white rounded-xl" style={{ border: '1px solid #E5E7EB' }}>
                      <div className="flex items-center justify-between px-4 py-3 border-b border-[#F1F5F9]">
                        <div className="text-[#1E293B] text-[13px] font-semibold" style={{ fontFamily: 'Sora' }}>Tool Activity</div>
                        <span className="flex items-center gap-1.5 text-[10px] text-[#10B981]"><span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse" /> Live</span>
                      </div>
                      <div className="px-3 py-2 space-y-1">
                        {[
                          { bg: '#4361EE', init: 'HS', tool: 'HS Classifier', query: 'Basmati rice export UAE', conf: 96, time: '2m ago' },
                          { bg: '#10B981', init: 'DC', tool: 'Duty Calculator', query: 'Mobile phones HS 8517.12', conf: 94, time: '5m ago' },
                          { bg: '#d97706', init: 'DK', tool: 'Doc Checker', query: 'Invoice validation cotton', conf: 78, time: '12m ago' },
                          { bg: '#4361EE', init: 'HS', tool: 'HS Classifier', query: 'Pharmaceutical bulk drugs', conf: 91, time: '18m ago' },
                          { bg: '#FF6F00', init: 'BF', tool: 'Buyer Finder', query: 'Cotton textile Germany', conf: 83, time: '31m ago' },
                        ].map((item, i) => (
                          <div key={i} className="flex items-center gap-2.5 py-2 px-2 rounded-lg hover:bg-[#F8FAFC]">
                            <div className="w-6 h-6 rounded-md flex items-center justify-center text-white text-[9px] font-bold shrink-0" style={{ background: item.bg }}>{item.init}</div>
                            <div className="flex-1 min-w-0">
                              <div className="text-[11px] font-semibold text-[#1E293B] truncate">{item.tool}</div>
                              <div className="text-[10px] text-[#64748B] truncate">{item.query}</div>
                            </div>
                            <div className="flex flex-col items-end shrink-0">
                              <span className={`px-1.5 py-0.5 rounded text-[9px] font-semibold ${item.conf >= 85 ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>{item.conf}%</span>
                              <span className="text-[9px] text-[#94A3B8] mt-0.5">{item.time}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: HS Code Lookup */}
            {activeTab === 'hs' && (
              <div className="flex" style={{ height: 520 }}>
                {/* Sidebar */}
                <div className="hidden md:flex flex-col w-[200px] shrink-0 py-4 px-3 border-r border-[#E5E7EB]" style={{ background: '#FFFFFF' }}>
                  <div className="flex items-center gap-2.5 mb-5 px-2">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: '#2563EB' }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><path d="M22 12h-4l-3 9L9 3l-3 9H2" /></svg>
                    </div>
                    <span className="text-[#1E293B] text-sm font-bold" style={{ fontFamily: 'Sora' }}>Trade<span style={{ color: '#2563EB' }}>AI</span></span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    {[
                      { icon: '📊', name: 'Dashboard', active: false },
                      { icon: '💬', name: 'TradeGuide AI', active: false },
                    ].map((item) => (
                      <div key={item.name} className={`px-3 py-2 text-[13px] rounded-lg flex items-center gap-2 ${item.active ? 'text-[#2563EB] font-semibold' : 'text-[#64748B]'}`} style={item.active ? { background: '#EFF6FF' } : {}}>
                        <span className="text-[12px]">{item.icon}</span> {item.name}
                      </div>
                    ))}
                  </div>
                  <div className="mt-2 mb-1 px-3 text-[10px] font-semibold text-[#94A3B8] uppercase tracking-wider">AI Tools</div>
                  <div className="flex flex-col gap-0.5">
                    {['🔍 HS Code Classifier', '💰 Duty Calculator', '📄 Document Checker', '📦 Landed Cost', '🛡️ Sanctions Checker', '🚚 Freight Predictor', '📋 Packaging Compliance', '📈 Trade Intelligence', '🌍 Market Finder'].map((item, idx) => (
                      <div key={item} className={`px-3 py-1.5 text-[12px] rounded-lg ${idx === 0 ? 'text-[#2563EB] font-semibold' : 'text-[#64748B]'}`} style={idx === 0 ? { background: '#EFF6FF' } : {}}>{item}</div>
                    ))}
                  </div>
                  <div className="mt-auto pt-3 border-t border-[#E5E7EB]">
                    <div className="px-3 text-[10px] font-semibold text-[#94A3B8] uppercase tracking-wider mb-2">Pro Tools 🔒</div>
                    <div className="px-3 py-1.5 text-[12px] text-[#64748B]">👥 Buyer/Supplier Finder</div>
                  </div>
                </div>
                {/* Main content */}
                <div className="flex-1 p-5 overflow-auto" style={{ background: '#F5F6FA' }}>
                  <div className="mb-4">
                    <div className="text-[#1E293B] font-bold text-base" data-en="HS Code Classifier" data-hi="एचएस कोड वर्गीकरण" style={{ fontFamily: 'Sora' }}>🔍 HS Code Classifier</div>
                    <div className="text-[#64748B] text-[11px]" data-en="Classify products using AI-powered HS code lookup" data-hi="AI-संचालित एचएस कोड लुकअप से उत्पादों का वर्गीकरण करें">Classify products using AI-powered HS code lookup</div>
                  </div>
                  {/* Search card */}
                  <div className="bg-white rounded-xl p-4 mb-4" style={{ border: '1px solid #E5E7EB', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                    <div className="text-[#9CA3AF] text-[10px] font-medium uppercase tracking-wide mb-2" data-en="Product Description" data-hi="उत्पाद विवरण">Product Description</div>
                    <div className="flex gap-3 mb-3">
                      <div className="flex-1 rounded-lg px-4 py-2.5 text-[#111827] text-sm" style={{ background: '#F8FAFC', border: '1px solid #E5E7EB' }}>Basmati rice, semi-milled, for export</div>
                      <button className="rounded-lg px-5 py-2.5 font-semibold text-sm text-white" data-en="Classify with AI" data-hi="AI से वर्गीकरण करें" style={{ background: '#2563EB', fontFamily: 'Sora' }}>Classify with AI</button>
                    </div>
                  </div>
                  {/* Result card */}
                  <div className="bg-white rounded-xl p-5" style={{ border: '1px solid #E5E7EB', borderLeft: '4px solid #2563EB', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <div className="text-[#9CA3AF] text-[10px] font-medium uppercase tracking-wide" data-en="HS Code" data-hi="एचएस कोड">HS CODE</div>
                        <div className="text-[#111827] font-extrabold text-[28px]" style={{ fontFamily: 'Sora' }}>1006.30</div>
                        <div className="text-[#6B7280] text-[13px]" data-en="Rice, semi-milled or wholly milled" data-hi="चावल, अर्ध-मिल्ड या पूर्ण मिल्ड">Rice, semi-milled or wholly milled</div>
                      </div>
                      <span className="text-[12px] font-bold px-3 py-1.5 rounded-full" data-en="Freely Importable" data-hi="स्वतंत्र रूप से आयात योग्य" style={{ background: '#ECFDF5', color: '#10B981' }}>FREELY IMPORTABLE ✓</span>
                    </div>
                    <div className="grid grid-cols-3 gap-3 mb-4">
                      {[{ label: 'BCD', val: '0%' }, { label: 'IGST', val: '5%' }, { label: 'SWS', val: '0.5%' }].map((d) => (
                        <div key={d.label} className="rounded-lg p-3 text-center bg-white" style={{ border: '1px solid #E5E7EB' }}>
                          <div className="text-[#9CA3AF] text-[10px] font-medium uppercase tracking-wide">{d.label}</div>
                          <div className="text-[#111827] font-bold text-xl" style={{ fontFamily: 'Sora' }}>{d.val}</div>
                        </div>
                      ))}
                    </div>
                    <div className="mb-3">
                      <div className="flex justify-between mb-1.5"><span className="text-[#9CA3AF] text-[11px]" data-en="Confidence Score" data-hi="विश्वसनीयता स्कोर">Confidence Score</span><span className="text-[#10B981] text-[11px] font-semibold">96%</span></div>
                      <div className="h-1.5 rounded-full" style={{ background: '#F3F4F6' }}><div className="h-full rounded-full" style={{ width: '96%', background: 'linear-gradient(90deg,#2563EB,#10B981)' }} /></div>
                    </div>
                    <div className="text-[#9CA3AF] text-[10px]" data-en="Source: CBIC Tariff Schedule 2024 • Last updated: 31 Mar 2026" data-hi="स्रोत: सीबीआईसी टैरिफ अनुसूची 2024 • अंतिम अपडेट: 31 मार्च 2026">Source: CBIC Tariff Schedule 2024 • Last updated: 31 Mar 2026</div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: Duty Calculator */}
            {activeTab === 'duty' && (
              <div className="flex" style={{ height: 520 }}>
                {/* Sidebar */}
                <div className="hidden md:flex flex-col w-[200px] shrink-0 py-4 px-3 border-r border-[#E5E7EB]" style={{ background: '#FFFFFF' }}>
                  <div className="flex items-center gap-2.5 mb-5 px-2">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: '#2563EB' }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><path d="M22 12h-4l-3 9L9 3l-3 9H2" /></svg>
                    </div>
                    <span className="text-[#1E293B] text-sm font-bold" style={{ fontFamily: 'Sora' }}>Trade<span style={{ color: '#2563EB' }}>AI</span></span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    {[
                      { icon: '📊', name: 'Dashboard', active: false },
                      { icon: '💬', name: 'TradeGuide AI', active: false },
                    ].map((item) => (
                      <div key={item.name} className={`px-3 py-2 text-[13px] rounded-lg flex items-center gap-2 ${item.active ? 'text-[#2563EB] font-semibold' : 'text-[#64748B]'}`} style={item.active ? { background: '#EFF6FF' } : {}}>
                        <span className="text-[12px]">{item.icon}</span> {item.name}
                      </div>
                    ))}
                  </div>
                  <div className="mt-2 mb-1 px-3 text-[10px] font-semibold text-[#94A3B8] uppercase tracking-wider">AI Tools</div>
                  <div className="flex flex-col gap-0.5">
                    {['🔍 HS Code Classifier', '💰 Duty Calculator', '📄 Document Checker', '📦 Landed Cost', '🛡️ Sanctions Checker', '🚚 Freight Predictor', '📋 Packaging Compliance', '📈 Trade Intelligence', '🌍 Market Finder'].map((item, idx) => (
                      <div key={item} className={`px-3 py-1.5 text-[12px] rounded-lg ${idx === 1 ? 'text-[#2563EB] font-semibold' : 'text-[#64748B]'}`} style={idx === 1 ? { background: '#EFF6FF' } : {}}>{item}</div>
                    ))}
                  </div>
                  <div className="mt-auto pt-3 border-t border-[#E5E7EB]">
                    <div className="px-3 text-[10px] font-semibold text-[#94A3B8] uppercase tracking-wider mb-2">Pro Tools 🔒</div>
                    <div className="px-3 py-1.5 text-[12px] text-[#64748B]">👥 Buyer/Supplier Finder</div>
                  </div>
                </div>
                {/* Main content */}
                <div className="flex-1 p-5 overflow-auto" style={{ background: '#F5F6FA' }}>
                  <div className="mb-4">
                    <div className="text-[#1E293B] font-bold text-base" data-en="Customs Duty Calculator" data-hi="सीमा शुल्क कैलकुलेटर" style={{ fontFamily: 'Sora' }}>🧮 Customs Duty Calculator</div>
                    <div className="text-[#64748B] text-[11px]" data-en="Calculate total import duties and taxes" data-hi="कुल आयात शुल्क और करों की गणना करें">Calculate total import duties and taxes</div>
                  </div>
                  {/* Input card */}
                  <div className="bg-white rounded-xl p-4 mb-4" style={{ border: '1px solid #E5E7EB', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                    <div className="grid grid-cols-3 gap-3 mb-3">
                      <div>
                        <div className="text-[#9CA3AF] text-[10px] font-medium uppercase tracking-wide mb-1.5" data-en="HS Code" data-hi="एचएस कोड">HS Code</div>
                        <div className="rounded-lg px-3 py-2.5 text-[#111827] text-sm" style={{ background: '#F8FAFC', border: '1px solid #E5E7EB' }}>8471.30.10</div>
                      </div>
                      <div>
                        <div className="text-[#9CA3AF] text-[10px] font-medium uppercase tracking-wide mb-1.5" data-en="Product Value (₹)" data-hi="उत्पाद मूल्य (₹)">Product Value (₹)</div>
                        <div className="rounded-lg px-3 py-2.5 text-[#111827] text-sm" style={{ background: '#F8FAFC', border: '1px solid #E5E7EB' }}>5,00,000</div>
                      </div>
                      <div>
                        <div className="text-[#9CA3AF] text-[10px] font-medium uppercase tracking-wide mb-1.5" data-en="Country of Origin" data-hi="मूल देश">Country of Origin</div>
                        <div className="rounded-lg px-3 py-2.5 text-[#111827] text-sm flex items-center justify-between" style={{ background: '#F8FAFC', border: '1px solid #E5E7EB' }}>China <span className="text-[#94A3B8]">▾</span></div>
                      </div>
                    </div>
                    <button className="w-full rounded-lg py-2.5 font-semibold text-[14px] text-white" data-en="Calculate Duty" data-hi="शुल्क की गणना करें" style={{ background: '#2563EB', fontFamily: 'Sora' }}>Calculate Duty</button>
                  </div>
                  {/* Result card */}
                  <div className="bg-white rounded-xl p-5" style={{ border: '1px solid #E5E7EB', borderLeft: '4px solid #F59E0B', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                    <div className="text-[#9CA3AF] text-[10px] font-medium uppercase tracking-wide mb-3" data-en="Duty Breakdown" data-hi="शुल्क विवरण">Duty Breakdown</div>
                    <div className="grid grid-cols-3 gap-3 mb-4">
                      {[{ label: 'BCD', val: '₹0', rate: '0%', color: '#2563EB' }, { label: 'SWS', val: '₹0', rate: '0%', color: '#F59E0B' }, { label: 'IGST', val: '₹90,000', rate: '18%', color: '#10B981' }].map((d) => (
                        <div key={d.label} className="rounded-lg p-3 text-center bg-white" style={{ border: '1px solid #E5E7EB' }}>
                          <div className="text-[#9CA3AF] text-[10px] font-medium uppercase tracking-wide">{d.label}</div>
                          <div className="text-[#111827] font-bold text-lg" style={{ fontFamily: 'Sora' }}>{d.rate}</div>
                          <div className="text-[#6B7280] text-[11px]">{d.val}</div>
                        </div>
                      ))}
                    </div>
                    {[
                      { label: 'CIF Value', val: '₹5,00,000' },
                      { label: 'BCD (0%)', val: '₹0' },
                      { label: 'Social Welfare Surcharge', val: '₹0' },
                      { label: 'IGST (18%)', val: '₹90,000' },
                    ].map((r) => (
                      <div key={r.label} className="flex justify-between py-2 border-b border-[#E5E7EB] text-[13px]"><span className="text-[#6B7280]">{r.label}</span><span className="text-[#111827]">{r.val}</span></div>
                    ))}
                    <div className="flex justify-between items-center pt-3 mt-1">
                      <span className="text-[#9CA3AF] text-[10px] font-medium uppercase tracking-wide" data-en="Total Landed Cost" data-hi="कुल लागत">Total Landed Cost</span>
                      <span className="text-[#111827] font-bold text-[22px]" style={{ fontFamily: 'Sora' }}>₹5,90,000</span>
                    </div>
                    <div className="text-[#6B7280] text-[11px] mt-0.5" data-en="Inclusive of all duties and taxes" data-hi="सभी शुल्क और कर सहित">Inclusive of all duties and taxes • Effective rate: 18.0%</div>
                    <div className="text-[#9CA3AF] text-[10px] mt-3" data-en="Source: CBIC Tariff Schedule 2024 • Last updated: 31 Mar 2026" data-hi="स्रोत: सीबीआईसी टैरिफ अनुसूची 2024 • अंतिम अपडेट: 31 मार्च 2026">Source: CBIC Tariff Schedule 2024 • Last updated: 31 Mar 2026</div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: TradeGuide Chat */}
            {activeTab === 'tradeguide' && (
              <div className="flex" style={{ height: 520 }}>
                {/* Sidebar */}
                <div className="hidden md:flex flex-col w-[200px] shrink-0 py-4 px-3 border-r border-[#E5E7EB]" style={{ background: '#FFFFFF' }}>
                  <div className="flex items-center gap-2.5 mb-5 px-2">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: '#2563EB' }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><path d="M22 12h-4l-3 9L9 3l-3 9H2" /></svg>
                    </div>
                    <span className="text-[#1E293B] text-sm font-bold" style={{ fontFamily: 'Sora' }}>Trade<span style={{ color: '#2563EB' }}>AI</span></span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    {[
                      { icon: '📊', name: 'Dashboard', active: false },
                      { icon: '💬', name: 'TradeGuide AI', active: true },
                    ].map((item) => (
                      <div key={item.name} className={`px-3 py-2 text-[13px] rounded-lg flex items-center gap-2 ${item.active ? 'text-[#2563EB] font-semibold' : 'text-[#64748B]'}`} style={item.active ? { background: '#EFF6FF' } : {}}>
                        <span className="text-[12px]">{item.icon}</span> {item.name}
                      </div>
                    ))}
                  </div>
                  <div className="mt-2 mb-1 px-3 text-[10px] font-semibold text-[#94A3B8] uppercase tracking-wider">AI Tools</div>
                  <div className="flex flex-col gap-0.5">
                    {['🔍 HS Code Classifier', '💰 Duty Calculator', '📄 Document Checker', '📦 Landed Cost', '🛡️ Sanctions Checker', '🚚 Freight Predictor', '📋 Packaging Compliance', '📈 Trade Intelligence', '🌍 Market Finder'].map((item) => (
                      <div key={item} className="px-3 py-1.5 text-[12px] text-[#64748B] rounded-lg">{item}</div>
                    ))}
                  </div>
                  <div className="mt-auto pt-3 border-t border-[#E5E7EB]">
                    <div className="px-3 text-[10px] font-semibold text-[#94A3B8] uppercase tracking-wider mb-2">Pro Tools 🔒</div>
                    <div className="px-3 py-1.5 text-[12px] text-[#64748B]">👥 Buyer/Supplier Finder</div>
                  </div>
                </div>
                {/* Main content */}
                <div className="flex-1 flex flex-col overflow-hidden" style={{ background: '#F5F6FA' }}>
                  {/* Header */}
                  <div className="p-4 pb-2" style={{ background: '#FFFFFF', borderBottom: '1px solid #E5E7EB' }}>
                    <div className="text-[#1E293B] font-bold text-base" data-en="TradeGuide AI" data-hi="ट्रेडगाइड AI" style={{ fontFamily: 'Sora' }}>💬 TradeGuide AI</div>
                    <div className="text-[#64748B] text-[11px]" data-en="Your AI-powered trade compliance assistant" data-hi="आपका AI-संचालित व्यापार अनुपालन सहायक">Your AI-powered trade compliance assistant</div>
                  </div>
                  {/* Chat card */}
                  <div className="flex-1 flex flex-col m-4 bg-white rounded-xl overflow-hidden" style={{ border: '1px solid #E5E7EB', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                    {/* Chat header bar */}
                    <div className="px-4 py-2.5 flex items-center gap-2" style={{ background: '#F8FAFC', borderBottom: '1px solid #E5E7EB' }}>
                      <div className="w-7 h-7 rounded-full flex items-center justify-center text-sm" style={{ background: '#EFF6FF' }}>🤖</div>
                      <div>
                        <div className="text-[#1E293B] text-[12px] font-semibold" data-en="TradeGuide" data-hi="ट्रेडगाइड">TradeGuide</div>
                        <div className="text-[#10B981] text-[10px] flex items-center gap-1">● <span data-en="Online — Hindi & English" data-hi="ऑनलाइन — हिंदी और अंग्रेज़ी">Online — Hindi &amp; English</span></div>
                      </div>
                    </div>
                    {/* Messages */}
                    <div className="flex-1 overflow-auto p-4 flex flex-col gap-3" style={{ background: '#FAFBFC' }}>
                      {/* AI welcome */}
                      <div className="flex gap-2 items-start">
                        <div className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] shrink-0" style={{ background: '#EFF6FF' }}>🤖</div>
                        <div className="rounded-2xl rounded-bl-sm px-4 py-2.5 text-[#374151] text-[13px] leading-relaxed max-w-[80%]" style={{ background: '#F3F4F6' }}>
                          <span data-en="Namaste! I'm TradeGuide AI. Ask me about HS codes, duties, or trade regulations." data-hi="नमस्ते! मैं ट्रेडगाइड AI हूँ। मुझसे एचएस कोड, शुल्क, या व्यापार नियमों के बारे में पूछें।">Namaste! I&apos;m TradeGuide AI. Ask me about HS codes, duties, or trade regulations.</span>
                        </div>
                      </div>
                      {/* User message */}
                      <div className="flex justify-end">
                        <div className="rounded-2xl rounded-br-sm px-4 py-2.5 text-white text-[13px] max-w-[70%]" style={{ background: '#2563EB' }}>Mujhe cotton shirts export karne hain Germany ko</div>
                      </div>
                      {/* AI response */}
                      <div className="flex gap-2 items-start">
                        <div className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] shrink-0" style={{ background: '#EFF6FF' }}>🤖</div>
                        <div className="rounded-2xl rounded-bl-sm px-4 py-3 text-[#374151] text-[13px] leading-relaxed max-w-[80%]" style={{ background: '#F3F4F6' }}>
                          Bahut accha! Cotton shirts Germany mein high demand mein hain. Pehle 3 cheezein bataiye:<br /><br />
                          1. Kya aapki company registered hai? (GST/IEC)<br />
                          2. Pehle kabhi export kiya hai?<br />
                          3. Kitni quantity bhejni hai?
                        </div>
                      </div>
                    </div>
                    {/* Suggested questions */}
                    <div className="px-4 py-2 flex gap-2 flex-wrap" style={{ borderTop: '1px solid #E5E7EB' }}>
                      {['What is the duty on electronics?', 'How to get IEC code?', 'Basmati rice export rules'].map((q) => (
                        <span key={q} className="text-[11px] px-3 py-1.5 rounded-full text-[#6B7280] hover:text-[#2563EB] hover:border-[#2563EB]/30 cursor-pointer transition-colors" style={{ border: '1px solid #E5E7EB', background: '#FFFFFF' }}>{q}</span>
                      ))}
                    </div>
                    {/* Input */}
                    <div className="px-4 py-3 flex gap-2.5" style={{ borderTop: '1px solid #E5E7EB', background: '#FFFFFF' }}>
                      <div className="flex-1 rounded-lg px-4 py-2.5 text-[#9CA3AF] text-[13px]" data-en="Ask about HS codes, duties, trade regulations..." data-hi="एचएस कोड, शुल्क, व्यापार नियमों के बारे में पूछें..." style={{ background: '#F8FAFC', border: '1px solid #E5E7EB' }}>Ask in Hindi or English...</div>
                      <button className="rounded-lg px-5 py-2.5 font-semibold text-sm text-white" data-en="Send" data-hi="भेजें" style={{ background: '#2563EB', fontFamily: 'Sora' }}>Send</button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="text-center mt-6">
            <Link href="/demo" className="text-[#1565C0] text-sm font-semibold hover:underline">Try Demo →</Link>
          </div>
        </div>
      </section>

      {/* ═══════════════════ SECTION 8 — TRADEGUIDE HIGHLIGHT ═══════════════════ */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="reveal rounded-2xl p-8 md:p-12 border border-[#E5E7EB]">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <span className="text-[#1565C0] text-[12px] font-semibold tracking-[0.15em] uppercase">TRADEGUIDE AI</span>
                <h2 className="zoho-heading text-[#1A1A1A] text-[32px] md:text-[40px] mt-3">Your Personal Export Guide</h2>
                <p className="text-[#6B7280] mt-4 leading-relaxed text-[15px]">
                  First time exporting? TradeGuide walks you through every step — from IEC registration to receiving payment. In Hindi or English. Like having an expert friend.
                </p>
                <div className="mt-6 space-y-3">
                  {['Step-by-step guidance through 8 export stages', 'Hindi & English bilingual support', 'Links to exact government forms & portals', 'Integrates with all 10 AI tools mid-conversation'].map((f) => (
                    <div key={f} className="flex items-center gap-3">
                      <CheckCircle size={16} className="text-green-500 flex-shrink-0" />
                      <span className="text-[#1A1A1A] text-[14px]">{f}</span>
                    </div>
                  ))}
                </div>
                <Link href="/tradeguide" className="inline-flex items-center gap-2 mt-8 px-6 py-3 rounded-lg font-bold text-[14px] text-white transition-colors" style={{ background: '#1565C0' }}>
                  Try TradeGuide Free <ChevronRight size={18} />
                </Link>
              </div>
              <div>
                <Image src="/icons/3d/tradeguide-bot.png" alt="TradeGuide AI" width={300} height={300} className="mx-auto object-contain drop-shadow-xl" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════ SECTION 9 — TRUST ═══════════════════ */}
      <section style={{ background: '#0D0D0D' }} className="py-20 px-6">
        <div className="max-w-6xl mx-auto text-center">
          <div className="reveal">
            <span className="text-[#FFC107] text-[12px] font-semibold tracking-[0.15em] uppercase">TRUST &amp; SECURITY</span>
            <h2 className="zoho-heading text-white text-[36px] md:text-[44px] mt-3">Built on Verified Data</h2>
            <p className="text-white/50 mt-4 max-w-lg mx-auto text-[15px]">Every result includes confidence scores, data sources, and timestamps. No black boxes.</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-12">
            {trustItems.map((t) => (
              <div key={t.title} className="reveal rounded-2xl p-6 text-center border border-[#2A2A2A] hover:border-[#1565C0] transition-all" style={{ background: '#1A1A1A' }}>
                <Image src={t.icon} alt={t.title} width={56} height={56} className="mx-auto object-contain" />
                <h3 className="text-white font-bold mt-3 mb-1 text-[14px]">{t.title}</h3>
                <p className="text-white/50 text-[12px]">{t.desc}</p>
              </div>
            ))}
          </div>
          <Link href="/trust" className="inline-flex items-center gap-2 text-[#1565C0] text-[14px] font-medium mt-8 hover:underline">Learn more about our security <ArrowRight size={14} /></Link>
        </div>
      </section>

      {/* ═══════════════════ SECTION 10 — PRICING ═══════════════════ */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-5xl mx-auto">
          <div className="reveal text-center mb-14">
            <span className="text-[#1565C0] text-[12px] font-semibold tracking-[0.15em] uppercase" style={{ fontFamily: 'Sora' }}>SIMPLE PRICING</span>
            <h2 className="zoho-heading text-[#1A1A1A] text-[36px] md:text-[44px] mt-3">Start Free, Scale as You Grow</h2>
            <p className="text-[#6B7280] mt-4 text-[15px]">No hidden fees. Cancel anytime. Starter is just ₹33/day.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-[960px] mx-auto">
            {pricingPlans.map((plan) => (
              <div key={plan.name} className={`reveal relative rounded-2xl p-7 border-2 transition-all ${plan.popular ? 'border-[#1565C0] shadow-xl' : 'border-[#E5E7EB]'}`} style={plan.popular ? { background: '#1565C0', color: 'white', transform: 'scale(1.05)' } : { background: 'white' }}>
                {plan.popular && <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-[#FFC107] text-[#1A1A1A] text-[11px] font-bold px-4 py-1 rounded-full flex items-center gap-1 shadow-md"><Star size={12} /> Most Popular</div>}
                <h3 className="zoho-heading text-xl">{plan.name}</h3>
                <div className="mt-3 mb-6">
                  <span className="zoho-heading text-[40px]">{plan.price}</span>
                  <span className="text-[14px] ml-1 opacity-70">{plan.period}</span>
                </div>
                <ul className="space-y-3 mb-7">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-[14px]" style={{ opacity: 0.85 }}>
                      <CheckCircle size={15} className={`flex-shrink-0 mt-0.5 ${plan.popular ? 'text-[#6EE7B7]' : 'text-green-500'}`} />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <Link href="/register" className={`block text-center py-3 rounded-lg font-bold text-[14px] transition-all ${plan.popular ? 'bg-[#FFC107] hover:bg-[#FFB300] text-[#1A1A1A]' : 'bg-gray-100 hover:bg-gray-200 text-[#1A1A1A] border border-gray-200'}`}>
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
          <div className="text-center mt-8">
            <Link href="/pricing" className="inline-flex items-center gap-2 text-[#1565C0] text-[14px] font-medium hover:underline">Compare all plans &amp; features <ArrowRight size={14} /></Link>
          </div>
        </div>
      </section>

      {/* ═══════════════════ SECTION 11 — FAQ ═══════════════════ */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-[720px] mx-auto">
          <div className="reveal text-center mb-12">
            <span className="text-[#1565C0] text-[12px] font-semibold tracking-[0.15em] uppercase" style={{ fontFamily: 'Sora' }}>FAQ</span>
            <h2 className="zoho-heading text-[#1A1A1A] text-[32px] md:text-[40px] mt-3">Common Questions</h2>
          </div>
          <div className="space-y-3">
            {homeFaqs.map((faq, i) => (
              <div key={i} className="reveal border border-[#E5E7EB] rounded-xl overflow-hidden">
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between px-6 py-4 text-left text-[#1A1A1A] font-semibold text-[15px] hover:bg-[#F8F9FA] transition-colors"
                >
                  <span>{faq.q}</span>
                  <ChevronDown size={18} className={`text-[#6B7280] shrink-0 transition-transform duration-200 ${openFaq === i ? 'rotate-180' : ''}`} />
                </button>
                {openFaq === i && (
                  <div className="px-6 pb-4 text-[#6B7280] text-[14px] leading-relaxed">{faq.a}</div>
                )}
              </div>
            ))}
          </div>
          <div className="text-center mt-8">
            <Link href="/faq" className="inline-flex items-center gap-2 text-[#1565C0] text-[14px] font-medium hover:underline">See all 20+ FAQs <ArrowRight size={14} /></Link>
          </div>
        </div>
      </section>

      {/* ═══════════════════ SECTION 12 — FINAL CTA ═══════════════════ */}
      <section className="zoho-hero py-20 px-6 relative">
        <div className="max-w-[800px] mx-auto text-center relative z-10">
          <div className="reveal">
            <h2 className="zoho-heading text-white text-[36px] md:text-[44px] mb-4">Ready to Simplify Your Trade?</h2>
            <p className="text-white/60 text-[16px] mb-8 max-w-lg mx-auto">Join 8,000+ traders. Free to start, no credit card required.</p>
            <div className="flex gap-4 justify-center flex-wrap">
              <Link href="/register" className="inline-flex items-center gap-2 bg-[#FFC107] hover:bg-[#FFB300] text-[#1A1A1A] font-bold rounded-md transition-colors" style={{ padding: '14px 32px', fontFamily: 'Sora' }}>
                Start Free <ArrowRight size={18} />
              </Link>
              <Link href="/register/buyer" className="inline-block text-white border-2 border-white/40 hover:border-white/70 hover:bg-white/10 rounded-md font-bold transition-all" style={{ padding: '14px 32px', fontFamily: 'Sora' }}>
                Register as Buyer
              </Link>
            </div>
            {/* Registration cards */}
            <div className="grid md:grid-cols-2 gap-6 mt-12 max-w-xl mx-auto">
              <Link href="/register/exporter" className="bg-white rounded-2xl p-8 text-left hover:shadow-lg hover:scale-[1.03] transition-all duration-200 cursor-pointer border-2 border-transparent hover:border-[#F5BA31]/50">
                <Image src="/icons/3d/auth-exporter.png" alt="Exporter" width={64} height={64} className="mb-4" />
                <h4 className="text-[#1A1A1A] font-bold text-lg">Indian Exporter</h4>
                <p className="text-[#6B7280] text-sm mt-1">Sell to global markets</p>
              </Link>
              <Link href="/register/buyer" className="bg-white rounded-2xl p-8 text-left hover:shadow-lg hover:scale-[1.03] transition-all duration-200 cursor-pointer border-2 border-transparent hover:border-[#2563EB]/40">
                <Image src="/icons/3d/auth-buyer.png" alt="Buyer" width={64} height={64} className="mb-4" />
                <h4 className="text-[#1A1A1A] font-bold text-lg">Global Buyer</h4>
                <p className="text-[#6B7280] text-sm mt-1">Source from India</p>
              </Link>
            </div>
            <p className="text-white/40 text-[13px] mt-6">
              Already have an account? <Link href="/login" className="text-white/70 font-medium hover:underline">Sign In</Link>
            </p>
          </div>
        </div>
      </section>

      {/* Chat Widget */}
      <ChatWidget />

      {/* ═══════════════════ FOOTER ═══════════════════ */}
      <footer className="relative z-10 bg-[#1B1B1B] text-white py-16 px-6">
        <div className="max-w-[1200px] mx-auto grid grid-cols-2 md:grid-cols-5 gap-8">
          <div className="col-span-2 md:col-span-1">
            <LogoFull size="small" />
            <p className="text-gray-400 text-[12px] mt-3 leading-relaxed">AI-powered import/export platform for Indian traders.</p>
            <div className="flex gap-3 mt-4">
              {['LinkedIn', 'Twitter'].map((s) => (
                <span key={s} className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-gray-400 text-xs hover:bg-white/20 transition-colors cursor-pointer">{s[0]}</span>
              ))}
            </div>
          </div>
          <div>
            <h4 className="font-bold text-white mb-4 text-[13px]">AI Tools</h4>
            <ul className="space-y-2">
              {[{ name: 'HS Code Classifier', slug: 'hs-code-classifier' }, { name: 'Duty Calculator', slug: 'duty-calculator' }, { name: 'Document Checker', slug: 'document-checker' }, { name: 'Landed Cost', slug: 'landed-cost-calculator' }, { name: 'Buyer Finder', slug: 'buyer-finder' }].map(t => (
                <li key={t.slug}><Link href={`/tool/${t.slug}`} className="text-gray-400 text-[12px] hover:text-white transition-colors">{t.name}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-white mb-4 text-[13px]">More Tools</h4>
            <ul className="space-y-2">
              {[{ name: 'Sanctions Checker', slug: 'sanctions-checker' }, { name: 'Freight Predictor', slug: 'freight-predictor' }, { name: 'Packaging', slug: 'packaging-compliance' }, { name: 'Trade Intelligence', slug: 'trade-intelligence' }, { name: 'Trade Finance', slug: 'trade-finance' }].map(t => (
                <li key={t.slug}><Link href={`/tool/${t.slug}`} className="text-gray-400 text-[12px] hover:text-white transition-colors">{t.name}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-white mb-4 text-[13px]">Resources</h4>
            <ul className="space-y-2">
              {[{ label: 'Blog', href: '/blog' }, { label: 'FAQ', href: '/faq' }, { label: 'Glossary', href: '/glossary' }, { label: 'Trust & Security', href: '/trust' }, { label: 'Partners', href: '/partners' }].map(t => (
                <li key={t.label}><Link href={t.href} className="text-gray-400 text-[12px] hover:text-white transition-colors">{t.label}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-white mb-4 text-[13px]">Company</h4>
            <ul className="space-y-2">
              {[{ label: 'About Us', href: '/about' }, { label: 'Pricing', href: '/pricing' }, { label: 'Careers', href: '/careers' }, { label: 'Contact', href: '/contact' }, { label: 'Terms', href: '/terms' }, { label: 'Privacy', href: '/privacy' }].map(t => (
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
