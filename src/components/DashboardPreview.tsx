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
      {/* Mini Sidebar */}
      <div className="hidden md:flex w-[50px] flex-col items-center gap-2 py-3 bg-navy-light/80 border-r border-white/5 shrink-0">
        {/* Logo circle */}
        <div className="w-6 h-6 rounded-full bg-saffron/90 flex items-center justify-center mb-2">
          <span className="text-[8px] font-bold text-navy">T</span>
        </div>
        {/* Icon dots */}
        {SIDEBAR_ICONS.map((Icon, i) => (
          <div
            key={i}
            className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${
              i === 0
                ? 'bg-saffron/20 border border-saffron/30'
                : 'hover:bg-white/5'
            }`}
          >
            <Icon className={`w-3.5 h-3.5 ${i === 0 ? 'text-saffron' : 'text-gray-text/60'}`} />
          </div>
        ))}
      </div>

      {/* Main Content */}
      <div className="flex-1 p-3 md:p-4 overflow-hidden">
        {/* Welcome */}
        <p className="text-[10px] md:text-xs text-gray-text mb-3">
          Namaste, Rajesh! <span role="img" aria-label="wave">👋</span>
        </p>

        {/* Stat Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-4">
          {STAT_CARDS.map((card) => (
            <div
              key={card.label}
              className="rounded-lg bg-white/[0.03] border border-white/5 p-2"
            >
              <p className="text-[8px] md:text-[9px] text-gray-text uppercase tracking-wider">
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
          <p className="text-[9px] text-gray-text mb-2 uppercase tracking-wider">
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
              <span key={d} className="text-[7px] text-gray-text/50 flex-1 text-center">
                {d}
              </span>
            ))}
          </div>
        </div>

        {/* Recent Queries Table */}
        <div>
          <p className="text-[9px] text-gray-text mb-1.5 uppercase tracking-wider">
            Recent Queries
          </p>
          <div className="rounded-lg border border-white/5 overflow-hidden">
            <div className="grid grid-cols-[1fr_60px_50px] md:grid-cols-[1fr_80px_60px] gap-1 px-2 py-1.5 bg-white/[0.02] text-[8px] text-gray-text/60 uppercase tracking-wider">
              <span>Query</span>
              <span>HS Code</span>
              <span>Conf.</span>
            </div>
            {RECENT_QUERIES.map((row, i) => (
              <div
                key={i}
                className="grid grid-cols-[1fr_60px_50px] md:grid-cols-[1fr_80px_60px] gap-1 px-2 py-1.5 border-t border-white/[0.03] text-[9px] md:text-[10px]"
              >
                <span className="text-white-off/80 truncate">{row.query}</span>
                <span className="text-gray-text font-mono">{row.hs}</span>
                <span className={row.color}>{row.confidence}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function HSCodePanel() {
  return (
    <div className="p-4 md:p-6 min-h-[320px]">
      {/* Search Input */}
      <div className="mb-4">
        <p className="text-[9px] text-gray-text mb-1.5 uppercase tracking-wider">
          Describe your product
        </p>
        <div className="flex items-center gap-2 rounded-lg bg-white/[0.04] border border-white/8 px-3 py-2">
          <Search className="w-3.5 h-3.5 text-gray-text/50 shrink-0" />
          <span className="text-[11px] text-white-off/80">
            Basmati rice, long grain, for export
          </span>
        </div>
      </div>

      {/* Result Card */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.3 }}
        className="rounded-xl bg-white/[0.03] border border-white/8 p-4 mb-3"
      >
        <div className="flex items-start justify-between mb-3">
          <div>
            <p className="text-[9px] text-gray-text uppercase tracking-wider mb-0.5">
              HS Code Classified
            </p>
            <p className="text-lg md:text-xl font-bold text-white-off font-mono">
              1006.30.20
            </p>
            <p className="text-[10px] text-gray-text mt-0.5">
              Semi-milled or wholly milled rice, Basmati
            </p>
          </div>
          <div className="flex flex-col items-end gap-1">
            <span className="badge badge-green text-[9px]">
              <CheckCircle className="w-3 h-3" />
              96% HIGH
            </span>
          </div>
        </div>

        {/* Duty Info Grid */}
        <div className="grid grid-cols-3 gap-2 pt-3 border-t border-white/5">
          <div className="text-center">
            <p className="text-[8px] text-gray-text uppercase">BCD</p>
            <p className="text-sm font-semibold text-green-light">0%</p>
          </div>
          <div className="text-center">
            <p className="text-[8px] text-gray-text uppercase">IGST</p>
            <p className="text-sm font-semibold text-saffron-light">5%</p>
          </div>
          <div className="text-center">
            <p className="text-[8px] text-gray-text uppercase">DGFT</p>
            <p className="text-sm font-semibold text-blue-light">Free</p>
          </div>
        </div>
      </motion.div>

      {/* Additional Info */}
      <div className="flex items-center gap-2 text-[9px] text-gray-text/70">
        <ShieldCheck className="w-3 h-3 text-green-light/60" />
        <span>Verified against CBIC tariff schedule 2024-25</span>
      </div>
    </div>
  );
}

function DutyCalculatorPanel() {
  const dutyBreakdown = [
    { label: 'BCD', value: 20, color: 'bg-blue-brand' },
    { label: 'SWS', value: 10, color: 'bg-saffron' },
    { label: 'IGST', value: 18, color: 'bg-green-light' },
  ];

  return (
    <div className="p-4 md:p-6 min-h-[320px]">
      {/* Input */}
      <div className="mb-4">
        <p className="text-[9px] text-gray-text mb-1.5 uppercase tracking-wider">
          Product &amp; Origin
        </p>
        <div className="flex items-center gap-2 rounded-lg bg-white/[0.04] border border-white/8 px-3 py-2">
          <Calculator className="w-3.5 h-3.5 text-gray-text/50 shrink-0" />
          <span className="text-[11px] text-white-off/80">
            HS 8517.12 - Mobile phones from China
          </span>
        </div>
      </div>

      {/* Result */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.3 }}
        className="rounded-xl bg-white/[0.03] border border-white/8 p-4 mb-4"
      >
        {/* Duty rates */}
        <div className="grid grid-cols-3 gap-3 mb-4">
          {dutyBreakdown.map((item) => (
            <div key={item.label} className="text-center">
              <p className="text-[8px] text-gray-text uppercase tracking-wider">{item.label}</p>
              <p className="text-lg font-bold text-white-off">{item.value}%</p>
            </div>
          ))}
        </div>

        {/* Total */}
        <div className="flex items-center justify-between pt-3 border-t border-white/5 mb-4">
          <span className="text-[10px] text-gray-text uppercase tracking-wider">
            Total Effective Duty
          </span>
          <span className="text-xl font-bold text-saffron">~55.4%</span>
        </div>

        {/* Mini bar chart breakdown */}
        <div>
          <p className="text-[8px] text-gray-text mb-2 uppercase tracking-wider">Breakdown</p>
          <div className="flex rounded-full overflow-hidden h-3 bg-white/[0.03]">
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
          <div className="flex gap-3 mt-2">
            {dutyBreakdown.map((item) => (
              <div key={item.label} className="flex items-center gap-1">
                <div className={`w-2 h-2 rounded-full ${item.color}`} />
                <span className="text-[8px] text-gray-text">
                  {item.label} {item.value}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function TradeGuideChatPanel() {
  return (
    <div className="flex flex-col p-4 md:p-6 min-h-[320px]">
      {/* Chat header */}
      <div className="flex items-center gap-2 mb-4 pb-2 border-b border-white/5">
        <div className="w-6 h-6 rounded-full bg-saffron/20 flex items-center justify-center">
          <MessageSquare className="w-3 h-3 text-saffron" />
        </div>
        <div>
          <p className="text-[10px] font-medium text-white-off">TradeGuide AI</p>
          <p className="text-[8px] text-green-light flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-green-light inline-block" />
            Online
          </p>
        </div>
      </div>

      {/* Chat messages */}
      <div className="flex-1 space-y-3">
        {/* User message */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="flex justify-end"
        >
          <div className="max-w-[75%] rounded-2xl rounded-br-sm bg-blue-brand/30 border border-blue-brand/20 px-3 py-2">
            <p className="text-[10px] md:text-[11px] text-white-off">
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
          <div className="max-w-[85%] rounded-2xl rounded-bl-sm bg-white/[0.04] border border-white/8 px-3 py-2.5">
            <p className="text-[10px] md:text-[11px] text-white-off/90 leading-relaxed">
              <span className="text-saffron font-medium">Spice Export to Dubai</span>
              <br />
              <span className="text-gray-text text-[9px]">
                Dubai ko spices export ke liye yeh steps follow karein:
              </span>
            </p>
            <ul className="mt-1.5 space-y-1">
              <li className="text-[9px] md:text-[10px] text-gray-text flex items-start gap-1.5">
                <span className="text-saffron mt-0.5">1.</span>
                <span>FSSAI license &amp; SPICES Board registration karein</span>
              </li>
              <li className="text-[9px] md:text-[10px] text-gray-text flex items-start gap-1.5">
                <span className="text-saffron mt-0.5">2.</span>
                <span>HS Code: 0904-0910 (spices category)</span>
              </li>
              <li className="text-[9px] md:text-[10px] text-gray-text flex items-start gap-1.5">
                <span className="text-saffron mt-0.5">3.</span>
                <span>Phytosanitary certificate Plant Quarantine se lein</span>
              </li>
              <li className="text-[9px] md:text-[10px] text-gray-text flex items-start gap-1.5">
                <span className="text-saffron mt-0.5">4.</span>
                <span>Dubai Municipality food safety standards follow karein</span>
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
          <div className="rounded-2xl rounded-bl-sm bg-white/[0.04] border border-white/8 px-4 py-2.5">
            <div className="flex items-center gap-1">
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  className="w-1.5 h-1.5 rounded-full bg-gray-text/50"
                  animate={{ y: [0, -4, 0], opacity: [0.4, 1, 0.4] }}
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

      {/* Input bar */}
      <div className="mt-3 flex items-center gap-2 rounded-xl bg-white/[0.03] border border-white/8 px-3 py-2">
        <span className="text-[10px] text-gray-text/40 flex-1">
          Ask anything about Indian trade...
        </span>
        <div className="w-6 h-6 rounded-lg bg-saffron/20 flex items-center justify-center">
          <ArrowRight className="w-3 h-3 text-saffron" />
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
        <div className="glass rounded-lg px-3 py-2 max-w-[180px]">
          <p className="text-[9px] text-white-off/80 leading-snug">{text}</p>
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
        <div className="glass rounded-lg px-3 py-2 max-w-[200px]">
          <p className="text-[9px] text-white-off/80 leading-snug">{text}</p>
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
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-heading font-bold text-white-off mb-2">
            Your Trade Command Center
          </h2>
          <p className="text-saffron/80 text-base md:text-lg font-heading mb-4">
            आपका ट्रेड कमांड सेंटर
          </p>
          <p className="text-gray-text text-sm md:text-base max-w-2xl mx-auto leading-relaxed">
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
                        : 'text-gray-text hover:text-white-off hover:bg-white/[0.04]'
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
              className="rounded-xl overflow-hidden border border-white/10 shadow-2xl transition-transform duration-500 ease-out"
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
              <div className="flex items-center gap-2 px-4 py-2.5 bg-[#0d1f35] border-b border-white/5">
                {/* Traffic light dots */}
                <div className="flex items-center gap-1.5">
                  <div className="w-[10px] h-[10px] rounded-full bg-[#ff5f57]" />
                  <div className="w-[10px] h-[10px] rounded-full bg-[#febc2e]" />
                  <div className="w-[10px] h-[10px] rounded-full bg-[#28c840]" />
                </div>
                {/* URL bar */}
                <div className="flex-1 flex justify-center">
                  <div className="flex items-center gap-1.5 bg-white/[0.04] border border-white/5 rounded-md px-3 py-1 max-w-xs w-full">
                    <ShieldCheck className="w-3 h-3 text-green-light/60 shrink-0" />
                    <span className="text-[10px] text-gray-text/70 font-mono truncate">
                      app.tradeai.in/dashboard
                    </span>
                  </div>
                </div>
                {/* Spacer for symmetry */}
                <div className="w-[52px]" />
              </div>

              {/* Tab Content */}
              <div className="bg-navy min-h-[320px] md:min-h-[380px] relative">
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
          <p className="text-gray-text text-sm md:text-base mb-5">
            This is what{' '}
            <span className="text-saffron font-semibold">{'\u20B9'}33/day</span>{' '}
            gets you.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <a
              href="/register"
              className="btn-glow inline-flex items-center gap-2 bg-saffron hover:bg-saffron-light text-navy font-semibold px-6 py-3 rounded-xl text-sm transition-colors"
            >
              Start Free — See Your Dashboard
              <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href="#demo"
              className="inline-flex items-center gap-2 border border-white/15 hover:border-white/30 text-white-off px-6 py-3 rounded-xl text-sm font-medium transition-colors hover:bg-white/[0.04]"
            >
              <Play className="w-4 h-4" />
              Watch 2-Min Demo
            </a>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
