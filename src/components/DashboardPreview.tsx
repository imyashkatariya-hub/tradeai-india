'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Search,
  Calculator,
  MessageSquare,
  BarChart3,
  FileText,
  Globe,
  ShieldCheck,
  TrendingUp,
  BookOpen,
  Users,
  Play,
  ArrowRight,
  CheckCircle,
} from 'lucide-react';
import { FadeIn, ScrollReveal, StaggerContainer, StaggerItem } from '@/components/motion';

// ---------------------------------------------------------------------------
// Data
// ---------------------------------------------------------------------------

const TABS = [
  { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
  { id: 'hscode', label: 'HS Code Lookup', icon: Search },
  { id: 'duty', label: 'Duty Calculator', icon: Calculator },
  { id: 'chat', label: 'TradeGuide Chat', icon: MessageSquare },
] as const;

type TabId = (typeof TABS)[number]['id'];

const STAT_CARDS = [
  { label: 'Queries', value: '47', color: 'bg-blue-brand/20 text-blue-light' },
  { label: 'HS Codes', value: '23', color: 'bg-saffron/20 text-saffron-light' },
  { label: 'Documents', value: '12', color: 'bg-green-brand/20 text-green-light' },
  { label: 'Duties', value: '\u20B934.2L', color: 'bg-gold/20 text-gold-light' },
];

const RECENT_QUERIES = [
  { query: 'Basmati rice export to UAE', hs: '1006.30', confidence: '96%', color: 'text-green-light' },
  { query: 'Mobile phone import duty', hs: '8517.12', confidence: '94%', color: 'text-green-light' },
  { query: 'Cotton textiles to Bangladesh', hs: '5208.21', confidence: '89%', color: 'text-saffron-light' },
];

const SIDEBAR_ICONS = [
  LayoutDashboard,
  Search,
  Calculator,
  MessageSquare,
  FileText,
  Globe,
  ShieldCheck,
  TrendingUp,
  BookOpen,
  Users,
];

const ANNOTATIONS = [
  {
    text: 'Real-time trade analytics at a glance',
    top: '18%',
    right: '-4%',
    delay: 1,
  },
  {
    text: 'All 10 AI tools, one click away',
    top: '50%',
    left: '-4%',
    delay: 2,
  },
  {
    text: 'Complete query history with confidence scores',
    bottom: '10%',
    right: '-4%',
    delay: 3,
  },
];

// ---------------------------------------------------------------------------
// Sub-components: Tab Content Panels
// ---------------------------------------------------------------------------

function DashboardOverviewPanel() {
  return (
    <div className="flex h-full min-h-[320px]">
      <MiniSidebar activeIndex={0} />

      {/* Main Content */}
      <div className="flex-1 p-3 md:p-4 overflow-hidden">
        {/* Welcome */}
        <p className="text-[10px] md:text-xs text-text-secondary mb-3">
          Namaste, Rajesh!
        </p>

        {/* Stat Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-4">
          {STAT_CARDS.map((card) => (
            <div
              key={card.label}
              className="rounded-lg bg-gray-50 border border-border-light p-2"
            >
              <p className="text-[8px] md:text-[9px] text-text-secondary uppercase tracking-wider">
                {card.label}
              </p>
              <p className={`text-sm md:text-base font-semibold mt-0.5 ${card.color.split(' ')[1]}`}>
                {card.value}
              </p>
            </div>
          ))}
        </div>

        {/* Mini Bar Chart */}
        <div className="mb-4">
          <p className="text-[9px] text-text-secondary mb-2 uppercase tracking-wider">
            Weekly Query Volume
          </p>
          <div className="flex items-end gap-1.5 h-[48px]">
            {[35, 52, 41, 68, 55, 72, 60].map((h, i) => (
              <motion.div
                key={i}
                className="flex-1 rounded-sm bg-gradient-to-t from-blue-brand/60 to-blue-light/40"
                initial={{ height: 0 }}
                animate={{ height: `${h}%` }}
                transition={{ duration: 0.6, delay: 0.1 * i, ease: 'easeOut' }}
              />
            ))}
          </div>
          <div className="flex justify-between mt-1">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
              <span key={d} className="text-[7px] text-text-secondary/50 flex-1 text-center">
                {d}
              </span>
            ))}
          </div>
        </div>

        {/* Recent Queries Table */}
        <div>
          <p className="text-[9px] text-text-secondary mb-1.5 uppercase tracking-wider">
            Recent Queries
          </p>
          <div className="rounded-lg border border-border-light overflow-hidden">
            <div className="grid grid-cols-[1fr_60px_50px] md:grid-cols-[1fr_80px_60px] gap-1 px-2 py-1.5 bg-gray-50 text-[8px] text-text-secondary/60 uppercase tracking-wider">
              <span>Query</span>
              <span>HS Code</span>
              <span>Conf.</span>
            </div>
            {RECENT_QUERIES.map((row, i) => (
              <div
                key={i}
                className="grid grid-cols-[1fr_60px_50px] md:grid-cols-[1fr_80px_60px] gap-1 px-2 py-1.5 border-t border-border-light text-[9px] md:text-[10px]"
              >
                <span className="text-text-primary/80 truncate">{row.query}</span>
                <span className="text-text-secondary font-mono">{row.hs}</span>
                <span className={row.color}>{row.confidence}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function MiniSidebar({ activeIndex }: { activeIndex: number }) {
  return (
    <div className="hidden md:flex w-[50px] flex-col items-center gap-2 py-3 bg-gray-50 border-r border-border-light shrink-0">
      {/* Logo circle */}
      <div className="w-6 h-6 rounded-full bg-saffron/90 flex items-center justify-center mb-2">
        <span className="text-[8px] font-bold text-white">T</span>
      </div>
      {/* Icon dots */}
      {SIDEBAR_ICONS.map((Icon, i) => (
        <div
          key={i}
          className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${
            i === activeIndex
              ? 'bg-saffron/20 border border-saffron/30'
              : 'hover:bg-gray-100'
          }`}
        >
          <Icon className={`w-3.5 h-3.5 ${i === activeIndex ? 'text-saffron' : 'text-text-secondary/60'}`} />
        </div>
      ))}
    </div>
  );
}

function HSCodePanel() {
  return (
    <div className="flex h-full min-h-[320px]">
      <MiniSidebar activeIndex={1} />
      <div className="flex-1 p-3 md:p-4 overflow-hidden">
        {/* Page Header */}
        <div className="mb-3">
          <p data-en="HS Code Classifier" data-hi="एचएस कोड वर्गीकरण" className="text-xs md:text-sm font-semibold text-text-primary">
            🔍 HS Code Classifier
          </p>
          <p data-en="Classify products using AI-powered HS code lookup" data-hi="AI-संचालित एचएस कोड लुकअप से उत्पादों का वर्गीकरण करें" className="text-[9px] text-text-secondary">
            Classify products using AI-powered HS code lookup
          </p>
        </div>

        {/* Search Card */}
        <div className="rounded-lg bg-white border border-border-light p-3 mb-3 shadow-sm">
          <p data-en="Product Description" data-hi="उत्पाद विवरण" className="text-[8px] text-text-secondary uppercase tracking-wider mb-1.5">
            Product Description
          </p>
          <div className="flex items-center gap-2 rounded-lg bg-gray-50 border border-border-light px-3 py-2 mb-2">
            <Search className="w-3.5 h-3.5 text-text-secondary/50 shrink-0" />
            <span data-en="Basmati rice, long grain, for export" data-hi="बासमती चावल, लंबा अनाज, निर्यात के लिए" className="text-[11px] text-text-primary/80">
              Basmati rice, long grain, for export
            </span>
          </div>
          <button className="w-full rounded-lg bg-blue-brand text-white text-[10px] font-medium py-1.5 hover:bg-blue-brand/90 transition-colors">
            <span data-en="Classify with AI" data-hi="AI से वर्गीकरण करें">Classify with AI</span>
          </button>
        </div>

        {/* Result Card */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className="rounded-lg bg-white border border-border-light border-l-[3px] border-l-blue-brand p-3 mb-2 shadow-sm"
        >
          <div className="flex items-start justify-between mb-2">
            <div>
              <p data-en="HS Code" data-hi="एचएस कोड" className="text-[8px] text-text-secondary uppercase tracking-wider mb-0.5">
                HS Code
              </p>
              <p className="text-base md:text-lg font-bold text-text-primary font-mono">
                1006.30.20
              </p>
              <p data-en="Semi-milled or wholly milled rice, Basmati" data-hi="अर्ध-मिल्ड या पूर्ण मिल्ड चावल, बासमती" className="text-[9px] text-text-secondary mt-0.5">
                Semi-milled or wholly milled rice, Basmati
              </p>
            </div>
            <span className="text-[8px] px-2 py-0.5 rounded-full bg-green-light/10 text-green-light font-medium border border-green-light/20 flex items-center gap-1">
              <CheckCircle className="w-2.5 h-2.5" />
              <span data-en="Freely Importable" data-hi="स्वतंत्र रूप से आयात योग्य">96% HIGH</span>
            </span>
          </div>

          {/* Duty Info Grid */}
          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-border-light">
            <div className="rounded-lg bg-gray-50 border border-border-light p-1.5 text-center">
              <p data-en="BCD" data-hi="बीसीडी" className="text-[7px] text-text-secondary uppercase tracking-wider">BCD</p>
              <p className="text-sm font-bold text-text-primary">0%</p>
            </div>
            <div className="rounded-lg bg-gray-50 border border-border-light p-1.5 text-center">
              <p data-en="IGST" data-hi="आईजीएसटी" className="text-[7px] text-text-secondary uppercase tracking-wider">IGST</p>
              <p className="text-sm font-bold text-text-primary">5%</p>
            </div>
            <div className="rounded-lg bg-gray-50 border border-border-light p-1.5 text-center">
              <p data-en="SWS" data-hi="एसडब्ल्यूएस" className="text-[7px] text-text-secondary uppercase tracking-wider">SWS</p>
              <p className="text-sm font-bold text-text-primary">0%</p>
            </div>
          </div>

          {/* Confidence */}
          <div className="mt-2 flex items-center justify-between">
            <span data-en="Confidence" data-hi="विश्वसनीयता" className="text-[8px] text-text-secondary">Confidence</span>
            <span className="text-[8px] font-medium text-green-light">96%</span>
          </div>
          <div className="h-1.5 rounded-full bg-gray-100 overflow-hidden mt-1">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-blue-brand to-green-light"
              initial={{ width: 0 }}
              animate={{ width: '96%' }}
              transition={{ duration: 0.8, delay: 0.5 }}
            />
          </div>
        </motion.div>

        {/* Source */}
        <div className="flex items-center gap-2 text-[8px] text-text-secondary/60">
          <ShieldCheck className="w-3 h-3 text-green-light/60" />
          <span data-en="Source: CBIC Tariff Schedule 2024 • Last updated: 31 Mar 2026" data-hi="स्रोत: सीबीआईसी टैरिफ अनुसूची 2024 • अंतिम अपडेट: 31 मार्च 2026">
            Source: CBIC Tariff Schedule 2024 • Last updated: 31 Mar 2026
          </span>
        </div>
      </div>
    </div>
  );
}

function DutyCalculatorPanel() {
  const dutyBreakdown = [
    { label: 'BCD', value: 20, amount: '₹2,00,000', color: 'bg-blue-brand' },
    { label: 'SWS', value: 10, amount: '₹20,000', color: 'bg-saffron' },
    { label: 'IGST', value: 18, amount: '₹2,19,600', color: 'bg-green-light' },
  ];

  return (
    <div className="flex h-full min-h-[320px]">
      <MiniSidebar activeIndex={2} />
      <div className="flex-1 p-3 md:p-4 overflow-hidden">
        {/* Page Header */}
        <div className="mb-3">
          <p data-en="Customs Duty Calculator" data-hi="सीमा शुल्क कैलकुलेटर" className="text-xs md:text-sm font-semibold text-text-primary">
            🧮 Customs Duty Calculator
          </p>
          <p data-en="Calculate total import duties and taxes" data-hi="कुल आयात शुल्क और करों की गणना करें" className="text-[9px] text-text-secondary">
            Calculate total import duties and taxes
          </p>
        </div>

        {/* Input Card */}
        <div className="rounded-lg bg-white border border-border-light p-3 mb-3 shadow-sm">
          <div className="grid grid-cols-3 gap-2 mb-2">
            <div>
              <p data-en="HS Code" data-hi="एचएस कोड" className="text-[7px] text-text-secondary uppercase tracking-wider mb-1">HS Code</p>
              <div className="rounded-md bg-gray-50 border border-border-light px-2 py-1.5">
                <span className="text-[10px] text-text-primary font-mono">8517.12</span>
              </div>
            </div>
            <div>
              <p data-en="Value (₹)" data-hi="मूल्य (₹)" className="text-[7px] text-text-secondary uppercase tracking-wider mb-1">Value (₹)</p>
              <div className="rounded-md bg-gray-50 border border-border-light px-2 py-1.5">
                <span className="text-[10px] text-text-primary">₹10,00,000</span>
              </div>
            </div>
            <div>
              <p data-en="Origin" data-hi="मूल देश" className="text-[7px] text-text-secondary uppercase tracking-wider mb-1">Origin</p>
              <div className="rounded-md bg-gray-50 border border-border-light px-2 py-1.5">
                <span className="text-[10px] text-text-primary">China</span>
              </div>
            </div>
          </div>
          <button className="w-full rounded-lg bg-blue-brand text-white text-[10px] font-medium py-1.5 hover:bg-blue-brand/90 transition-colors">
            <span data-en="Calculate Duty" data-hi="शुल्क की गणना करें">Calculate Duty</span>
          </button>
        </div>

        {/* Result Card */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className="rounded-lg bg-white border border-border-light border-l-[3px] border-l-saffron p-3 mb-2 shadow-sm"
        >
          <p data-en="Duty Breakdown" data-hi="शुल्क विवरण" className="text-[8px] text-text-secondary uppercase tracking-wider mb-2">
            Duty Breakdown
          </p>

          {/* Duty stat grid */}
          <div className="grid grid-cols-3 gap-2 mb-3">
            {dutyBreakdown.map((item) => (
              <div key={item.label} className="rounded-lg bg-gray-50 border border-border-light p-1.5 text-center">
                <p className="text-[7px] text-text-secondary uppercase tracking-wider">{item.label}</p>
                <p className="text-sm font-bold text-text-primary">{item.value}%</p>
                <p className="text-[7px] text-text-secondary">{item.amount}</p>
              </div>
            ))}
          </div>

          {/* Total */}
          <div className="flex items-center justify-between pt-2 border-t border-border-light">
            <span data-en="Total Landed Cost" data-hi="कुल लागत" className="text-[9px] text-text-secondary uppercase tracking-wider">
              Total Landed Cost
            </span>
            <span className="text-base font-bold text-text-primary">₹14,39,600</span>
          </div>
          <p data-en="Inclusive of all duties and taxes" data-hi="सभी शुल्क और कर सहित" className="text-[7px] text-text-secondary mt-0.5">
            Inclusive of all duties and taxes
          </p>

          {/* Breakdown bar */}
          <div className="mt-2">
            <div className="flex rounded-full overflow-hidden h-2 bg-gray-100">
              {dutyBreakdown.map((item) => (
                <motion.div
                  key={item.label}
                  className={`${item.color} h-full`}
                  initial={{ width: 0 }}
                  animate={{ width: `${(item.value / 48) * 100}%` }}
                  transition={{ duration: 0.6, delay: 0.4 }}
                />
              ))}
            </div>
            <div className="flex gap-3 mt-1">
              {dutyBreakdown.map((item) => (
                <div key={item.label} className="flex items-center gap-1">
                  <div className={`w-1.5 h-1.5 rounded-full ${item.color}`} />
                  <span className="text-[7px] text-text-secondary">
                    {item.label} {item.value}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Source */}
        <div className="flex items-center gap-2 text-[8px] text-text-secondary/60">
          <ShieldCheck className="w-3 h-3 text-green-light/60" />
          <span data-en="Source: CBIC Tariff Schedule 2024 • Last updated: 31 Mar 2026" data-hi="स्रोत: सीबीआईसी टैरिफ अनुसूची 2024 • अंतिम अपडेट: 31 मार्च 2026">
            Source: CBIC Tariff Schedule 2024 • Last updated: 31 Mar 2026
          </span>
        </div>
      </div>
    </div>
  );
}

function TradeGuideChatPanel() {
  return (
    <div className="flex h-full min-h-[320px]">
      <MiniSidebar activeIndex={3} />
      <div className="flex-1 flex flex-col p-3 md:p-4 overflow-hidden">
        {/* Page Header */}
        <div className="mb-2">
          <p data-en="TradeGuide AI" data-hi="ट्रेडगाइड AI" className="text-xs md:text-sm font-semibold text-text-primary">
            💬 TradeGuide AI
          </p>
          <p data-en="Your AI-powered trade compliance assistant" data-hi="आपका AI-संचालित व्यापार अनुपालन सहायक" className="text-[9px] text-text-secondary">
            Your AI-powered trade compliance assistant
          </p>
        </div>

        {/* Chat Card */}
        <div className="flex-1 flex flex-col rounded-lg bg-white border border-border-light shadow-sm overflow-hidden">
          {/* Chat header */}
          <div className="flex items-center gap-2 px-3 py-2 border-b border-border-light bg-gray-50">
            <div className="w-5 h-5 rounded-full bg-saffron/20 flex items-center justify-center">
              <MessageSquare className="w-2.5 h-2.5 text-saffron" />
            </div>
            <div>
              <p data-en="TradeGuide" data-hi="ट्रेडगाइड" className="text-[9px] font-medium text-text-primary">🤖 TradeGuide</p>
              <p className="text-[7px] text-green-light flex items-center gap-1">
                <span className="w-1 h-1 rounded-full bg-green-light inline-block" />
                <span data-en="Online" data-hi="ऑनलाइन">Online</span>
              </p>
            </div>
          </div>

          {/* Chat messages */}
          <div className="flex-1 p-2.5 space-y-2.5 bg-gray-50/30">
            {/* AI welcome */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="flex justify-start"
            >
              <div className="max-w-[80%] rounded-2xl rounded-bl-sm bg-gray-50 border border-border-light px-3 py-2">
                <p data-en="Namaste! I'm TradeGuide AI. Ask me about HS codes, duties, or trade regulations." data-hi="नमस्ते! मैं ट्रेडगाइड AI हूँ। मुझसे एचएस कोड, शुल्क, या व्यापार नियमों के बारे में पूछें।" className="text-[9px] text-text-secondary leading-relaxed">
                  Namaste! I&apos;m TradeGuide AI. Ask me about HS codes, duties, or trade regulations.
                </p>
              </div>
            </motion.div>

            {/* User message */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.3 }}
              className="flex justify-end"
            >
              <div className="max-w-[70%] rounded-2xl rounded-br-sm bg-blue-brand px-3 py-2">
                <p data-en="I want to export spices to Dubai" data-hi="मुझे दुबई को मसाले निर्यात करने हैं" className="text-[9px] text-white">
                  Mujhe spices export karne hain Dubai ko
                </p>
              </div>
            </motion.div>

            {/* AI response */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.6 }}
              className="flex justify-start"
            >
              <div className="max-w-[85%] rounded-2xl rounded-bl-sm bg-gray-50 border border-border-light px-3 py-2">
                <p className="text-[9px] text-text-primary/90 leading-relaxed">
                  <span className="text-saffron font-medium" data-en="Spice Export to Dubai" data-hi="दुबई को मसाला निर्यात">Spice Export to Dubai</span>
                </p>
                <ul className="mt-1 space-y-0.5">
                  <li data-en="1. Get FSSAI license & SPICES Board registration" data-hi="1. FSSAI लाइसेंस और मसाला बोर्ड पंजीकरण प्राप्त करें" className="text-[8px] text-text-secondary flex items-start gap-1">
                    <span className="text-saffron">1.</span>
                    <span>FSSAI license &amp; SPICES Board registration</span>
                  </li>
                  <li data-en="2. HS Code: 0904-0910 (spices)" data-hi="2. एचएस कोड: 0904-0910 (मसाले)" className="text-[8px] text-text-secondary flex items-start gap-1">
                    <span className="text-saffron">2.</span>
                    <span>HS Code: 0904-0910 (spices category)</span>
                  </li>
                  <li data-en="3. Get Phytosanitary certificate" data-hi="3. फाइटोसैनिटरी प्रमाणपत्र प्राप्त करें" className="text-[8px] text-text-secondary flex items-start gap-1">
                    <span className="text-saffron">3.</span>
                    <span>Phytosanitary certificate from Plant Quarantine</span>
                  </li>
                  <li data-en="4. Follow Dubai Municipality food safety standards" data-hi="4. दुबई नगरपालिका खाद्य सुरक्षा मानकों का पालन करें" className="text-[8px] text-text-secondary flex items-start gap-1">
                    <span className="text-saffron">4.</span>
                    <span>Dubai Municipality food safety standards</span>
                  </li>
                </ul>
              </div>
            </motion.div>

            {/* Typing indicator */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3, delay: 1.2 }}
              className="flex justify-start"
            >
              <div className="rounded-2xl rounded-bl-sm bg-gray-50 border border-border-light px-3 py-2">
                <div className="flex items-center gap-1">
                  {[0, 1, 2].map((i) => (
                    <motion.div
                      key={i}
                      className="w-1.5 h-1.5 rounded-full bg-gray-text/50"
                      animate={{ y: [0, -3, 0], opacity: [0.4, 1, 0.4] }}
                      transition={{
                        duration: 0.8,
                        repeat: Infinity,
                        delay: i * 0.15,
                        ease: 'easeInOut',
                      }}
                    />
                  ))}
                </div>
              </div>
            </motion.div>
          </div>

          {/* Suggested questions */}
          <div className="px-2.5 py-1.5 border-t border-border-light bg-white">
            <div className="flex gap-1.5 overflow-x-auto scrollbar-none">
              {[
                { en: 'What is the duty on electronics?', hi: 'इलेक्ट्रॉनिक्स पर शुल्क क्या है?' },
                { en: 'How to get IEC code?', hi: 'IEC कोड कैसे प्राप्त करें?' },
                { en: 'Basmati rice export rules', hi: 'बासमती चावल निर्यात नियम' },
              ].map((q) => (
                <span
                  key={q.en}
                  data-en={q.en}
                  data-hi={q.hi}
                  className="text-[7px] px-2 py-1 rounded-full border border-border-light bg-white text-text-secondary whitespace-nowrap hover:border-blue-brand/30 hover:text-blue-brand transition-colors"
                >
                  {q.en}
                </span>
              ))}
            </div>
          </div>

          {/* Input bar */}
          <div className="flex items-center gap-2 px-2.5 py-2 border-t border-border-light bg-white">
            <div className="flex-1 rounded-lg bg-gray-50 border border-border-light px-2.5 py-1.5">
              <span data-en="Ask about HS codes, duties, trade regulations..." data-hi="एचएस कोड, शुल्क, व्यापार नियमों के बारे में पूछें..." className="text-[8px] text-text-secondary/40">
                Ask about HS codes, duties, trade regulations...
              </span>
            </div>
            <div className="w-6 h-6 rounded-lg bg-blue-brand flex items-center justify-center">
              <ArrowRight className="w-3 h-3 text-white" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Annotation Component (for Tab 1 only)
// ---------------------------------------------------------------------------

function Annotation({
  text,
  top,
  bottom,
  left,
  right,
  delay,
}: {
  text: string;
  top?: string;
  bottom?: string;
  left?: string;
  right?: string;
  delay: number;
}) {
  const isLeft = !!left;

  return (
    <motion.div
      className="absolute z-20 hidden lg:flex items-center gap-2 pointer-events-none"
      style={{ top, bottom, left, right }}
      initial={{ opacity: 0, x: isLeft ? -20 : 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, delay, ease: [0.22, 0.61, 0.36, 1] }}
    >
      {isLeft && (
        <div className="bg-white border border-border-light shadow-sm rounded-lg px-3 py-2 max-w-[180px]">
          <p className="text-[9px] text-text-primary/80 leading-snug">{text}</p>
        </div>
      )}

      {/* Connector line */}
      <div className={`flex items-center gap-1 ${isLeft ? '' : 'flex-row-reverse'}`}>
        <div className="w-8 h-px bg-saffron/30" />
        {/* Pulsing dot */}
        <motion.div
          className="w-3 h-3 rounded-full bg-saffron/80 border-2 border-saffron/30"
          animate={{
            scale: [1, 1.3, 1],
            opacity: [0.8, 1, 0.8],
            boxShadow: [
              '0 0 0 0 rgba(255,111,0,0.3)',
              '0 0 0 6px rgba(255,111,0,0)',
              '0 0 0 0 rgba(255,111,0,0.3)',
            ],
          }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        />
      </div>

      {!isLeft && (
        <div className="bg-white border border-border-light shadow-sm rounded-lg px-3 py-2 max-w-[200px]">
          <p className="text-[9px] text-text-primary/80 leading-snug">{text}</p>
        </div>
      )}
    </motion.div>
  );
}

// ---------------------------------------------------------------------------
// Main Component
// ---------------------------------------------------------------------------

export default function DashboardPreview() {
  const [activeTab, setActiveTab] = useState<TabId>('overview');

  return (
    <section className="section-padding relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[600px] rounded-full bg-blue-brand/[0.06] blur-3xl pointer-events-none" />

      <div className="container-narrow relative z-10">
        {/* ----------------------------------------------------------------- */}
        {/* Section Header */}
        {/* ----------------------------------------------------------------- */}
        <FadeIn className="text-center mb-10 md:mb-14">
          <p className="text-saffron text-xs md:text-sm font-semibold uppercase tracking-[0.2em] mb-3">
            See It in Action
          </p>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-heading font-bold text-text-primary mb-2">
            Your Trade Command Center
          </h2>
          <p className="text-saffron/80 text-base md:text-lg font-heading mb-4">
            आपका ट्रेड कमांड सेंटर
          </p>
          <p className="text-text-secondary text-sm md:text-base max-w-2xl mx-auto leading-relaxed">
            10 AI-powered tools, real-time duty calculations, and bilingual trade guidance — all
            in one beautiful dashboard built for Indian exporters &amp; importers.
          </p>
        </FadeIn>

        {/* ----------------------------------------------------------------- */}
        {/* Tab Bar */}
        {/* ----------------------------------------------------------------- */}
        <ScrollReveal className="mb-6">
          <div className="flex overflow-x-auto scrollbar-none md:justify-center gap-1 md:gap-2 pb-2 -mx-4 px-4 md:mx-0 md:px-0">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`
                    relative flex items-center gap-1.5 px-3 md:px-4 py-2 rounded-lg text-[11px] md:text-xs
                    font-medium whitespace-nowrap transition-colors shrink-0
                    ${
                      isActive
                        ? 'text-saffron bg-saffron/10'
                        : 'text-text-secondary hover:text-teal hover:bg-gray-50'
                    }
                  `}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                  {isActive && (
                    <motion.div
                      layoutId="tab-underline"
                      className="absolute bottom-0 left-2 right-2 h-[2px] bg-saffron rounded-full"
                      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </ScrollReveal>

        {/* ----------------------------------------------------------------- */}
        {/* Browser Chrome Frame */}
        {/* ----------------------------------------------------------------- */}
        <ScrollReveal delay={0.15}>
          <div className="relative">
            {/* Annotations — only for overview tab, hidden on mobile */}
            <AnimatePresence>
              {activeTab === 'overview' &&
                ANNOTATIONS.map((anno, i) => (
                  <Annotation
                    key={i}
                    text={anno.text}
                    top={anno.top}
                    bottom={anno.bottom}
                    left={anno.left}
                    right={anno.right}
                    delay={anno.delay}
                  />
                ))}
            </AnimatePresence>

            {/* Frame with perspective tilt */}
            <div
              className="rounded-xl overflow-hidden border border-border-light shadow-2xl transition-transform duration-500 ease-out"
              style={{
                transform: 'perspective(1200px) rotateY(-2deg) rotateX(2deg)',
                boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)',
              }}
              onMouseEnter={(e) => {
                if (window.innerWidth >= 768) {
                  (e.currentTarget as HTMLDivElement).style.transform =
                    'perspective(1200px) rotateY(0deg) rotateX(0deg)';
                }
              }}
              onMouseLeave={(e) => {
                if (window.innerWidth >= 768) {
                  (e.currentTarget as HTMLDivElement).style.transform =
                    'perspective(1200px) rotateY(-2deg) rotateX(2deg)';
                }
              }}
            >
              {/* Browser Bar */}
              <div className="flex items-center gap-2 px-4 py-2.5 bg-gray-100 border-b border-border-light">
                {/* Traffic light dots */}
                <div className="flex items-center gap-1.5">
                  <div className="w-[10px] h-[10px] rounded-full bg-[#ff5f57]" />
                  <div className="w-[10px] h-[10px] rounded-full bg-[#febc2e]" />
                  <div className="w-[10px] h-[10px] rounded-full bg-[#28c840]" />
                </div>
                {/* URL bar */}
                <div className="flex-1 flex justify-center">
                  <div className="flex items-center gap-1.5 bg-gray-50 border border-border-light rounded-md px-3 py-1 max-w-xs w-full">
                    <ShieldCheck className="w-3 h-3 text-green-light/60 shrink-0" />
                    <span className="text-[10px] text-text-secondary/70 font-mono truncate">
                      app.tradeai.in/dashboard
                    </span>
                  </div>
                </div>
                {/* Spacer for symmetry */}
                <div className="w-[52px]" />
              </div>

              {/* Tab Content */}
              <div className="bg-white min-h-[320px] md:min-h-[380px] relative">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTab}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                  >
                    {activeTab === 'overview' && <DashboardOverviewPanel />}
                    {activeTab === 'hscode' && <HSCodePanel />}
                    {activeTab === 'duty' && <DutyCalculatorPanel />}
                    {activeTab === 'chat' && <TradeGuideChatPanel />}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </ScrollReveal>

        {/* ----------------------------------------------------------------- */}
        {/* CTA Below Preview */}
        {/* ----------------------------------------------------------------- */}
        <FadeIn delay={0.3} className="text-center mt-10 md:mt-14">
          <p className="text-text-secondary text-sm md:text-base mb-5">
            This is what{' '}
            <span className="text-saffron font-semibold">{'\u20B9'}33/day</span>{' '}
            gets you.
          </p>
          <div className="flex items-center justify-center">
            <a
              href="/demo"
              className="btn-glow inline-flex items-center gap-2 bg-saffron hover:bg-saffron-light text-navy font-semibold px-8 py-3.5 rounded-xl text-sm transition-colors"
            >
              Try Demo
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
