'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { LogoFull } from '@/components/Logo';
import {
  ArrowLeft, ArrowRight, Package, Globe, Shield, BarChart3,
  Users, Zap, CheckCircle, Cpu, Store,
} from 'lucide-react';

const exporterBenefits = [
  '18 AI-powered trade tools',
  'List products on marketplace',
  'Get buyer leads from 50+ countries',
  'Verified exporter badge',
  'Trust score & reviews',
  'Free to start',
];

const buyerBenefits = [
  'Browse verified Indian exporters',
  'Post buying requirements',
  'Send inquiries directly',
  'AI-matched supplier suggestions',
  'Compare suppliers & products',
  'Completely free — forever',
];

export default function RegisterChoicePage() {
  return (
    <div className="min-h-screen bg-navy flex flex-col items-center justify-center px-6 py-12">
      <div className="absolute inset-0 pointer-events-none" style={{
        backgroundImage: 'linear-gradient(rgba(26,94,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(26,94,255,0.04) 1px, transparent 1px)',
        backgroundSize: '48px 48px',
      }} />

      <div className="relative z-10 w-full max-w-4xl">
        <Link href="/" className="inline-flex items-center gap-2 text-gray-text hover:text-white-off text-sm mb-8 transition-colors">
          <ArrowLeft size={16} /> Back to home
        </Link>

        <div className="text-center mb-10">
          <div className="mb-4">
            <LogoFull />
          </div>
          <h1 className="font-heading text-3xl md:text-4xl font-bold text-white-off mb-3">
            Join TradeAI India
          </h1>
          <p className="text-gray-text text-lg">
            Choose how you want to use the platform
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Indian Exporter Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Link href="/register/exporter" className="block group">
              <div className="bg-navy-light border border-white/8 rounded-2xl p-8 hover:border-saffron/30 transition-all hover:shadow-lg hover:shadow-saffron/5 h-full">
                <div className="w-14 h-14 rounded-2xl bg-saffron/10 border border-saffron/20 flex items-center justify-center mb-5">
                  <Package size={28} className="text-saffron" />
                </div>

                <h2 className="font-heading text-xl font-bold text-white-off mb-2 flex items-center gap-2">
                  Indian Exporter / Seller
                  <span className="text-[10px] font-bold bg-saffron/10 text-saffron px-2 py-0.5 rounded-full border border-saffron/20">POPULAR</span>
                </h2>
                <p className="text-gray-text text-sm mb-5">
                  List products, get verified, access AI tools, and connect with global buyers.
                </p>

                <div className="space-y-2.5 mb-6">
                  {exporterBenefits.map(b => (
                    <div key={b} className="flex items-center gap-2.5 text-sm text-gray-text">
                      <CheckCircle size={14} className="text-green-400 flex-shrink-0" />
                      <span>{b}</span>
                    </div>
                  ))}
                </div>

                <div className="flex items-center gap-3 mb-4">
                  <div className="flex -space-x-2">
                    {[Shield, BarChart3, Cpu].map((Icon, i) => (
                      <div key={i} className="w-7 h-7 rounded-full bg-white/[0.05] border border-white/10 flex items-center justify-center">
                        <Icon size={12} className="text-saffron" />
                      </div>
                    ))}
                  </div>
                  <span className="text-gray-text text-xs">GST & IEC verification available</span>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-white/8">
                  <span className="text-white-off font-medium text-sm">Register as Exporter</span>
                  <ArrowRight size={18} className="text-saffron group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </Link>
          </motion.div>

          {/* Global Buyer Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Link href="/register/buyer" className="block group">
              <div className="bg-navy-light border border-white/8 rounded-2xl p-8 hover:border-blue-brand/30 transition-all hover:shadow-lg hover:shadow-blue-brand/5 h-full">
                <div className="w-14 h-14 rounded-2xl bg-blue-brand/10 border border-blue-brand/20 flex items-center justify-center mb-5">
                  <Globe size={28} className="text-blue-brand" />
                </div>

                <h2 className="font-heading text-xl font-bold text-white-off mb-2 flex items-center gap-2">
                  Global Buyer
                  <span className="text-[10px] font-bold bg-green-500/10 text-green-400 px-2 py-0.5 rounded-full border border-green-500/20">FREE</span>
                </h2>
                <p className="text-gray-text text-sm mb-5">
                  Browse Indian exporters, post buying requirements, and send inquiries — all for free.
                </p>

                <div className="space-y-2.5 mb-6">
                  {buyerBenefits.map(b => (
                    <div key={b} className="flex items-center gap-2.5 text-sm text-gray-text">
                      <CheckCircle size={14} className="text-blue-light flex-shrink-0" />
                      <span>{b}</span>
                    </div>
                  ))}
                </div>

                <div className="flex items-center gap-3 mb-4">
                  <div className="flex -space-x-2">
                    {[Users, Store, Zap].map((Icon, i) => (
                      <div key={i} className="w-7 h-7 rounded-full bg-white/[0.05] border border-white/10 flex items-center justify-center">
                        <Icon size={12} className="text-blue-light" />
                      </div>
                    ))}
                  </div>
                  <span className="text-gray-text text-xs">No payment required</span>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-white/8">
                  <span className="text-white-off font-medium text-sm">Register as Buyer</span>
                  <ArrowRight size={18} className="text-blue-light group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </Link>
          </motion.div>
        </div>

        <p className="text-gray-text text-sm text-center mt-8">
          Already have an account?{' '}
          <Link href="/login" className="text-saffron hover:text-saffron-light font-medium">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
