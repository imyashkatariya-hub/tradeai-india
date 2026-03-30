'use client';

import Link from 'next/link';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LogoFull } from '@/components/Logo';
import { Menu, X, ChevronDown } from 'lucide-react';
import ChatWidget from '@/components/ChatWidget';
import { TrustTextBar } from '@/components/TrustBar';

export default function PublicPageLayout({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);

  const toolLinks = [
    { name: 'HS Code Classifier', slug: 'hs-code-classifier' },
    { name: 'Duty Calculator', slug: 'duty-calculator' },
    { name: 'Document Checker', slug: 'document-checker' },
    { name: 'Landed Cost Calculator', slug: 'landed-cost-calculator' },
    { name: 'Buyer Finder', slug: 'buyer-finder' },
    { name: 'Sanctions Checker', slug: 'sanctions-checker' },
    { name: 'Freight Predictor', slug: 'freight-predictor' },
    { name: 'Packaging Compliance', slug: 'packaging-compliance' },
    { name: 'Trade Intelligence', slug: 'trade-intelligence' },
    { name: 'Trade Finance', slug: 'trade-finance' },
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-[#E8E8E8]">
        <div className="max-w-7xl mx-auto flex items-center justify-between px-6 md:px-10 h-[64px]">
          <Link href="/" className="no-underline shrink-0">
            <LogoFull />
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-8">
            <div
              className="relative"
              onMouseEnter={() => setToolsOpen(true)}
              onMouseLeave={() => setToolsOpen(false)}
            >
              <button className="text-[15px] font-medium text-[#373737] hover:text-[#111] transition-colors flex items-center gap-1.5">
                Tools
                <ChevronDown
                  size={14}
                  className={`transition-transform duration-200 ${toolsOpen ? 'rotate-180' : ''}`}
                />
              </button>
              <AnimatePresence>
                {toolsOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.15 }}
                    className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-60 bg-white rounded-xl border border-[#E8E8E8] p-1.5 shadow-lg"
                  >
                    {toolLinks.map((tool) => (
                      <Link
                        key={tool.slug}
                        href={`/tool/${tool.slug}`}
                        className="block px-3 py-2 text-[13px] text-[#555] hover:text-[#111] hover:bg-[#F7F7F7] rounded-lg transition-colors"
                      >
                        {tool.name}
                      </Link>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <Link href="/pricing" className="text-[15px] font-medium text-[#373737] hover:text-[#111] transition-colors">
              Pricing
            </Link>
            <Link href="/register/buyer" className="text-[15px] font-medium text-[#373737] hover:text-[#111] transition-colors">
              For Buyers
            </Link>
            <Link href="/login" className="text-[15px] font-medium text-[#373737] hover:text-[#111] transition-colors">
              Login
            </Link>
          </div>

          <div className="hidden md:block">
            <Link
              href="/register"
              className="bg-[#F5BA31] hover:bg-[#E5AC25] text-black font-bold text-[15px] px-6 py-2.5 rounded-lg transition-colors"
            >
              Start Free
            </Link>
          </div>

          <button
            className="md:hidden text-[#373737] p-2 rounded-lg hover:bg-[#F5F5F5] transition-colors"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 bg-white pt-[72px] px-6 md:hidden overflow-y-auto"
          >
            <div className="flex flex-col gap-1 py-4">
              <p className="text-[#999] text-[11px] uppercase tracking-widest font-semibold mb-2 px-3">AI Tools</p>
              {toolLinks.map((tool) => (
                <Link
                  key={tool.slug}
                  href={`/tool/${tool.slug}`}
                  className="text-[#373737] text-[15px] px-3 py-2.5 rounded-lg hover:bg-[#F7F7F7] transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {tool.name}
                </Link>
              ))}
              <div className="h-px bg-[#E8E8E8] my-3" />
              <Link href="/pricing" className="text-[#373737] text-[16px] font-medium px-3 py-2.5 rounded-lg hover:bg-[#F7F7F7] transition-colors" onClick={() => setMobileMenuOpen(false)}>Pricing</Link>
              <Link href="/register/buyer" className="text-[#373737] text-[16px] font-medium px-3 py-2.5 rounded-lg hover:bg-[#F7F7F7] transition-colors" onClick={() => setMobileMenuOpen(false)}>For Buyers</Link>
              <Link href="/about" className="text-[#373737] text-[16px] font-medium px-3 py-2.5 rounded-lg hover:bg-[#F7F7F7] transition-colors" onClick={() => setMobileMenuOpen(false)}>About</Link>
              <div className="h-px bg-[#E8E8E8] my-3" />
              <Link href="/login" className="text-[#373737] text-[16px] font-medium px-3 py-2.5 rounded-lg hover:bg-[#F7F7F7] transition-colors" onClick={() => setMobileMenuOpen(false)}>Login</Link>
              <Link
                href="/register"
                className="bg-[#F5BA31] hover:bg-[#E5AC25] text-black font-bold text-[15px] px-6 py-3 rounded-lg text-center transition-colors mt-2"
                onClick={() => setMobileMenuOpen(false)}
              >
                Start Free
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Page Header */}
      {title && (
        <section className="relative z-10 bg-[#2563EB] pt-32 pb-12 px-6">
          <div className="max-w-4xl mx-auto text-center">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
              <h1 className="text-[48px] leading-tight font-extrabold text-white">{title}</h1>
              {subtitle && <p className="text-[16px] text-white/80 mt-4 max-w-2xl mx-auto">{subtitle}</p>}
            </motion.div>
          </div>
        </section>
      )}

      {/* Page Content */}
      <section className="relative z-10 pb-24 bg-[#FAFAFA]">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          {children}
        </motion.div>
      </section>

      {/* Trust Text Bar */}
      <TrustTextBar />

      {/* Chat Widget */}
      <ChatWidget />

      {/* Footer */}
      <footer className="relative z-10 bg-[#1B1B1B] pt-16 pb-0 px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-5 gap-8">
          <div className="col-span-2 md:col-span-1">
            <LogoFull size="small" dark />
            <p className="text-[#999] text-[13px] mt-3 leading-relaxed">AI-powered import/export platform for Indian traders.</p>
          </div>
          <div>
            <h4 className="text-[14px] font-bold text-white mb-4">AI Tools</h4>
            <ul className="space-y-2.5">
              {[
                { name: 'HS Code Classifier', slug: 'hs-code-classifier' },
                { name: 'Duty Calculator', slug: 'duty-calculator' },
                { name: 'Document Checker', slug: 'document-checker' },
                { name: 'Landed Cost', slug: 'landed-cost-calculator' },
                { name: 'Buyer Finder', slug: 'buyer-finder' },
              ].map((t) => (
                <li key={t.slug}><Link href={`/tool/${t.slug}`} className="text-[13px] text-[#999] hover:text-white transition-colors">{t.name}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-[14px] font-bold text-white mb-4">Resources</h4>
            <ul className="space-y-2.5">
              {[
                { label: 'Blog', href: '/blog' },
                { label: 'FAQ', href: '/faq' },
                { label: 'Glossary', href: '/glossary' },
                { label: 'Trust & Security', href: '/trust' },
                { label: 'Partners', href: '/partners' },
              ].map((t) => (
                <li key={t.label}><Link href={t.href} className="text-[13px] text-[#999] hover:text-white transition-colors">{t.label}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-[14px] font-bold text-white mb-4">Company</h4>
            <ul className="space-y-2.5">
              {[
                { label: 'About Us', href: '/about' },
                { label: 'Pricing', href: '/pricing' },
                { label: 'Careers', href: '/careers' },
                { label: 'Contact', href: '/contact' },
              ].map((t) => (
                <li key={t.label}><Link href={t.href} className="text-[13px] text-[#999] hover:text-white transition-colors">{t.label}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-[14px] font-bold text-white mb-4">Legal</h4>
            <ul className="space-y-2.5">
              {[
                { label: 'Terms of Service', href: '/terms' },
                { label: 'Privacy Policy', href: '/privacy' },
                { label: 'Disclaimer', href: '/disclaimer' },
                { label: 'Refund Policy', href: '/refund' },
              ].map((t) => (
                <li key={t.label}><Link href={t.href} className="text-[13px] text-[#999] hover:text-white transition-colors">{t.label}</Link></li>
              ))}
            </ul>
          </div>
        </div>
        <div className="max-w-6xl mx-auto mt-12 py-6 border-t border-[#333] flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-[#777] text-[12px]">Made with love in India</p>
          <p className="text-[#777] text-[12px]">&copy; 2025 TradeAI India. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
