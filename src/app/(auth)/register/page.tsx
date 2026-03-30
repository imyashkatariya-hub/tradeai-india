'use client';

import Link from 'next/link';
import { LogoFull } from '@/components/Logo';
import {
  ArrowRight, CheckCircle, Shield, BarChart3,
  Users, Zap, Cpu, Store,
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
    <div className="min-h-screen bg-[#FAFAFA] flex flex-col items-center justify-center px-6 py-12">
      <div className="w-full max-w-4xl">
        {/* Logo */}
        <div className="flex justify-center mb-8">
          <LogoFull />
        </div>

        <div className="text-center mb-10">
          <h1 className="text-[28px] md:text-[32px] font-bold text-[#1a1a1a] mb-2">
            Join TradeAI India
          </h1>
          <p className="text-[15px] text-[#6b6b6b]">
            Choose how you want to use the platform
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Indian Exporter Card */}
          <Link href="/register/exporter" className="block group">
            <div className="bg-white border border-gray-200 rounded-xl p-7 hover:border-[#F5BA31]/50 transition-all hover:shadow-md h-full">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg bg-[#FFF8E1] flex items-center justify-center">
                  <Cpu size={20} className="text-[#F5BA31]" />
                </div>
                <div>
                  <h2 className="text-[17px] font-bold text-[#1a1a1a] flex items-center gap-2">
                    Indian Exporter / Seller
                    <span className="text-[10px] font-bold bg-[#FFF8E1] text-[#D4930D] px-2 py-0.5 rounded-full">POPULAR</span>
                  </h2>
                </div>
              </div>
              <p className="text-[13px] text-[#6b6b6b] mb-5">
                List products, get verified, access AI tools, and connect with global buyers.
              </p>

              <div className="space-y-2.5 mb-6">
                {exporterBenefits.map(b => (
                  <div key={b} className="flex items-center gap-2.5 text-[13px] text-[#373737]">
                    <CheckCircle size={14} className="text-green-500 flex-shrink-0" />
                    <span>{b}</span>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-3 mb-4">
                <div className="flex -space-x-2">
                  {[Shield, BarChart3, Cpu].map((Icon, i) => (
                    <div key={i} className="w-7 h-7 rounded-full bg-[#FAFAFA] border border-gray-200 flex items-center justify-center">
                      <Icon size={12} className="text-[#F5BA31]" />
                    </div>
                  ))}
                </div>
                <span className="text-[#6b6b6b] text-[11px]">GST & IEC verification available</span>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                <span className="text-[#1a1a1a] font-semibold text-[13px]">Register as Exporter</span>
                <ArrowRight size={18} className="text-[#F5BA31] group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          </Link>

          {/* Global Buyer Card */}
          <Link href="/register/buyer" className="block group">
            <div className="bg-white border border-gray-200 rounded-xl p-7 hover:border-[#2563EB]/30 transition-all hover:shadow-md h-full">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg bg-[#EFF6FF] flex items-center justify-center">
                  <Store size={20} className="text-[#2563EB]" />
                </div>
                <div>
                  <h2 className="text-[17px] font-bold text-[#1a1a1a] flex items-center gap-2">
                    Global Buyer
                    <span className="text-[10px] font-bold bg-green-50 text-green-600 px-2 py-0.5 rounded-full">FREE</span>
                  </h2>
                </div>
              </div>
              <p className="text-[13px] text-[#6b6b6b] mb-5">
                Browse Indian exporters, post buying requirements, and send inquiries — all for free.
              </p>

              <div className="space-y-2.5 mb-6">
                {buyerBenefits.map(b => (
                  <div key={b} className="flex items-center gap-2.5 text-[13px] text-[#373737]">
                    <CheckCircle size={14} className="text-[#2563EB] flex-shrink-0" />
                    <span>{b}</span>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-3 mb-4">
                <div className="flex -space-x-2">
                  {[Users, Store, Zap].map((Icon, i) => (
                    <div key={i} className="w-7 h-7 rounded-full bg-[#FAFAFA] border border-gray-200 flex items-center justify-center">
                      <Icon size={12} className="text-[#2563EB]" />
                    </div>
                  ))}
                </div>
                <span className="text-[#6b6b6b] text-[11px]">No payment required</span>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                <span className="text-[#1a1a1a] font-semibold text-[13px]">Register as Buyer</span>
                <ArrowRight size={18} className="text-[#2563EB] group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          </Link>
        </div>

        <p className="text-[14px] text-[#6b6b6b] text-center mt-8">
          Already have an account?{' '}
          <Link href="/login" className="text-[#2563EB] hover:underline font-medium">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
