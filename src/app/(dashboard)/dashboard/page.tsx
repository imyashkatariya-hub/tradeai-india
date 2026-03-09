'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Calculator, FileCheck, DollarSign, Users, Ship,
  Package, Shield, BarChart3, Landmark, MessageCircle,
  ArrowRight, Zap, TrendingUp, Activity, AlertTriangle, X
} from 'lucide-react';

const tools = [
  { href: '/tools/hs-code', icon: Search, name: 'HS Code Classifier', desc: 'Find ITC-HS codes', color: 'from-blue-brand to-blue-light' },
  { href: '/tools/duty-calculator', icon: Calculator, name: 'Duty Calculator', desc: 'Calculate customs duty', color: 'from-saffron to-saffron-light' },
  { href: '/tools/document-checker', icon: FileCheck, name: 'Document Checker', desc: 'Check trade documents', color: 'from-green-brand to-green-light' },
  { href: '/tools/landed-cost', icon: DollarSign, name: 'Landed Cost', desc: 'Calculate total cost', color: 'from-gold to-gold-light' },
  { href: '/tools/buyer-finder', icon: Users, name: 'Buyer Finder', desc: 'Find verified buyers', color: 'from-purple-500 to-purple-400' },
  { href: '/tools/sanctions-checker', icon: Shield, name: 'Sanctions Checker', desc: 'Screen entities', color: 'from-red-500 to-red-400' },
  { href: '/tools/freight-predictor', icon: Ship, name: 'Freight Predictor', desc: 'Predict shipping rates', color: 'from-cyan-500 to-cyan-400' },
  { href: '/tools/packaging-compliance', icon: Package, name: 'Packaging Compliance', desc: 'Check requirements', color: 'from-amber-500 to-amber-400' },
  { href: '/tools/trade-intelligence', icon: BarChart3, name: 'Trade Intelligence', desc: 'Market insights', color: 'from-indigo-500 to-indigo-400' },
  { href: '/tools/trade-finance', icon: Landmark, name: 'Trade Finance', desc: 'Payment guidance', color: 'from-emerald-500 to-emerald-400' },
];

function ServiceStatusBanner() {
  const [status, setStatus] = useState<{ status: string; ai: string; message: string } | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    fetch('/api/health')
      .then(r => r.json())
      .then(data => setStatus(data))
      .catch(() => setStatus({ status: 'error', ai: 'unreachable', message: 'Could not check AI service' }));
  }, []);

  if (!status || dismissed) return null;

  // Show green banner for operational, amber for demo mode
  const isDemo = status.ai === 'demo_mode';
  const isOk = status.status === 'ok';

  if (isOk) return null; // All good, no banner needed

  return (
    <AnimatePresence>
      {!dismissed && (
        <motion.div
          initial={{ opacity: 0, y: -10, height: 0 }}
          animate={{ opacity: 1, y: 0, height: 'auto' }}
          exit={{ opacity: 0, y: -10, height: 0 }}
          className={`rounded-xl p-4 border flex items-start gap-3 ${
            isDemo
              ? 'bg-amber-500/10 border-amber-500/20'
              : 'bg-red-500/10 border-red-500/20'
          }`}
        >
          {isDemo ? (
            <Zap size={18} className="text-amber-400 flex-shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle size={18} className="text-red-400 flex-shrink-0 mt-0.5" />
          )}
          <div className="flex-1">
            <p className={`text-sm font-medium ${isDemo ? 'text-amber-300' : 'text-red-300'}`}>
              {isDemo ? '⚡ Demo Mode Active' : 'AI Service: Issue Detected'}
            </p>
            <p className="text-gray-text text-xs mt-1">
              {isDemo
                ? 'AI tools are showing sample data. All features work — results are realistic examples. When API credits are available, you\'ll get real-time AI-powered analysis.'
                : 'AI features may be temporarily unavailable. Other features work normally.'}
            </p>
          </div>
          <button onClick={() => setDismissed(true)} className="text-gray-text hover:text-white-off p-1 rounded-lg hover:bg-white/5 transition-colors">
            <X size={16} />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16, scale: 0.97 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.4, ease: [0.22, 0.61, 0.36, 1] as [number, number, number, number] },
  },
};

export default function DashboardPage() {
  const { data: session } = useSession();
  const user = session?.user as Record<string, unknown> | undefined;
  const firstName = (user?.name as string)?.split(' ')[0] || 'Trader';

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Service Status Banner */}
      <ServiceStatusBanner />

      {/* Welcome */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
      >
        <div>
          <h1 className="font-heading text-2xl md:text-3xl font-extrabold text-white-off">
            Welcome back, {firstName}!
          </h1>
          <p className="text-gray-text mt-1">Your AI-powered trade dashboard</p>
        </div>
        <motion.div whileHover={{ scale: 1.03, y: -1 }} whileTap={{ scale: 0.97 }}>
          <Link href="/tradeguide" className="bg-gradient-to-br from-saffron to-saffron-light text-white px-5 py-2.5 rounded-xl font-semibold text-sm flex items-center gap-2 shadow-lg shadow-saffron/25 btn-glow">
            <MessageCircle size={16} /> Open TradeGuide AI
          </Link>
        </motion.div>
      </motion.div>

      {/* Stats */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-2 md:grid-cols-4 gap-4"
      >
        {[
          { icon: Zap, label: 'Queries Used', value: '0 / 10', color: 'text-saffron', bgColor: 'bg-saffron/10' },
          { icon: TrendingUp, label: 'Plan', value: (user?.subscriptionTier as string) || 'Free', color: 'text-blue-light', bgColor: 'bg-blue-brand/10' },
          { icon: Shield, label: 'KYC Status', value: (user?.kycStatus as string) || 'None', color: 'text-green-light', bgColor: 'bg-green-brand/10' },
          { icon: Activity, label: 'Tools Available', value: '10', color: 'text-gold', bgColor: 'bg-gold/10' },
        ].map((stat) => (
          <motion.div key={stat.label} variants={itemVariants} className="glass-card rounded-xl p-4">
            <div className="flex items-center gap-2 mb-3">
              <div className={`w-7 h-7 rounded-lg ${stat.bgColor} flex items-center justify-center`}>
                <stat.icon size={14} className={stat.color} />
              </div>
              <span className="text-gray-text text-xs font-medium">{stat.label}</span>
            </div>
            <span className="font-heading font-bold text-xl text-white-off">{stat.value}</span>
          </motion.div>
        ))}
      </motion.div>

      {/* TradeGuide CTA */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.5 }}
        className="gradient-border rounded-2xl p-6 md:p-8"
        style={{ background: 'linear-gradient(135deg, rgba(26,94,255,0.08), rgba(255,111,0,0.08))' }}
      >
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <motion.div
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              className="w-12 h-12 rounded-xl bg-saffron/20 flex items-center justify-center shadow-lg shadow-saffron/10"
            >
              <MessageCircle size={24} className="text-saffron" />
            </motion.div>
            <div>
              <h3 className="font-heading font-bold text-lg text-white-off">TradeGuide AI — Your Personal Export Guide</h3>
              <p className="text-gray-text text-sm mt-1">
                Tell TradeGuide what you want to export or import. It will walk you through every step — registration, documentation, customs, payment. In Hindi & English.
              </p>
            </div>
          </div>
          <motion.div whileHover={{ scale: 1.03, y: -1 }} whileTap={{ scale: 0.97 }}>
            <Link href="/tradeguide" className="bg-saffron hover:bg-saffron-light text-white px-6 py-2.5 rounded-xl font-semibold text-sm flex items-center gap-2 whitespace-nowrap transition-all btn-glow shadow-md shadow-saffron/20">
              Start Chat <ArrowRight size={16} />
            </Link>
          </motion.div>
        </div>
      </motion.div>

      {/* Tools Grid */}
      <div>
        <motion.h2
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="font-heading font-bold text-xl text-white-off mb-4"
        >
          AI Tools
        </motion.h2>
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4"
        >
          {tools.map((tool) => (
            <motion.div key={tool.href} variants={itemVariants}>
              <Link href={tool.href}
                className="group glass-card rounded-xl p-4 block card-shine h-full">
                <motion.div
                  whileHover={{ scale: 1.1, rotate: 3 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 17 }}
                  className={`w-10 h-10 rounded-lg bg-gradient-to-br ${tool.color} flex items-center justify-center mb-3 shadow-lg`}
                >
                  <tool.icon size={18} className="text-white" />
                </motion.div>
                <h3 className="font-heading font-bold text-sm text-white-off mb-1">{tool.name}</h3>
                <p className="text-gray-text text-xs">{tool.desc}</p>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
