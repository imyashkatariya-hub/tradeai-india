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
    <div className="min-h-screen bg-content-bg">
      {/* Background effects */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute inset-0" style={{
          backgroundImage: 'linear-gradient(rgba(226,232,240,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(226,232,240,0.4) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }} />
        <div className="absolute inset-0" style={{
          background: 'radial-gradient(ellipse 80% 60% at 10% 20%, rgba(26,188,156,0.06) 0%, transparent 60%), radial-gradient(ellipse 60% 50% at 90% 80%, rgba(255,111,0,0.04) 0%, transparent 55%)',
        }} />
      </div>

      {/* Navbar */}
      <motion.nav
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 md:px-12 h-[68px] bg-white/90 backdrop-blur-xl border-b border-border-light shadow-sm"
      >
        <Link href="/" className="no-underline">
          <LogoFull />
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-6">
          {/* Tools dropdown */}
          <div className="relative" onMouseEnter={() => setToolsOpen(true)} onMouseLeave={() => setToolsOpen(false)}>
            <button className="text-text-secondary text-sm font-medium hover:text-teal transition-colors flex items-center gap-1">
              Tools <ChevronDown size={14} className={`transition-transform ${toolsOpen ? 'rotate-180' : ''}`} />
            </button>
            <AnimatePresence>
              {toolsOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  transition={{ duration: 0.2 }}
                  className="absolute top-full left-0 mt-2 w-56 bg-white rounded-2xl border border-border-light p-2 shadow-xl"
                >
                  {toolLinks.map((tool) => (
                    <Link
                      key={tool.slug}
                      href={`/tool/${tool.slug}`}
                      className="block px-3 py-2 text-sm text-text-secondary hover:text-teal hover:bg-gray-50 rounded-lg transition-colors"
                    >
                      {tool.name}
                    </Link>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <Link href="/pricing" className="text-text-secondary text-sm font-medium hover:text-teal transition-colors">Pricing</Link>
          <Link href="/register/buyer" className="text-teal text-sm font-medium hover:text-teal-dark transition-colors">For Buyers</Link>
          <Link href="/login" className="text-text-secondary text-sm font-medium hover:text-teal transition-colors">Login</Link>
          <Link href="/register" className="bg-gradient-to-r from-saffron to-saffron-light hover:from-saffron-light hover:to-saffron text-white px-6 py-2.5 rounded-full font-semibold text-sm transition-all btn-glow shadow-lg shadow-saffron/20">
            Start Free →
          </Link>
        </div>

        {/* Mobile hamburger */}
        <button
          className="md:hidden text-text-primary p-2.5 rounded-lg hover:bg-gray-100 transition-colors"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </motion.nav>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-white/95 backdrop-blur-xl pt-20 px-6 md:hidden overflow-y-auto"
          >
            <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }} className="flex flex-col gap-4 pb-8">
              <p className="text-text-secondary text-xs uppercase tracking-wider">AI Tools</p>
              {toolLinks.map((tool) => (
                <Link key={tool.slug} href={`/tool/${tool.slug}`} className="text-text-primary text-sm pl-2" onClick={() => setMobileMenuOpen(false)}>
                  {tool.name}
                </Link>
              ))}
              <div className="h-px bg-border-light my-2" />
              <Link href="/pricing" className="text-text-primary text-lg" onClick={() => setMobileMenuOpen(false)}>Pricing</Link>
              <Link href="/register/buyer" className="text-teal text-lg font-medium" onClick={() => setMobileMenuOpen(false)}>For Buyers</Link>
              <Link href="/about" className="text-text-primary text-lg" onClick={() => setMobileMenuOpen(false)}>About</Link>
              <div className="h-px bg-border-light my-2" />
              <Link href="/login" className="text-text-primary text-lg" onClick={() => setMobileMenuOpen(false)}>Login</Link>
              <Link href="/register" className="bg-gradient-to-r from-saffron to-saffron-light text-white px-6 py-3 rounded-full font-semibold text-center shadow-lg shadow-saffron/20" onClick={() => setMobileMenuOpen(false)}>
                Start Free →
              </Link>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Page Header */}
      {title && (
        <section className="relative z-10 pt-32 pb-12 px-6">
          <div className="max-w-4xl mx-auto text-center">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
              <h1 className="font-heading text-4xl md:text-5xl font-extrabold text-text-primary">{title}</h1>
              {subtitle && <p className="text-text-secondary mt-4 text-lg max-w-2xl mx-auto">{subtitle}</p>}
            </motion.div>
          </div>
        </section>
      )}

      {/* Page Content */}
      <section className="relative z-10 pb-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          {children}
        </motion.div>
      </section>

      {/* Trust Text Bar */}
      <TrustTextBar />

      {/* Chat Widget */}
      <ChatWidget />

      {/* Footer */}
      <footer className="relative z-10 border-t border-border-light bg-gray-50 py-16 px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-5 gap-8">
          <div className="col-span-2 md:col-span-1">
            <LogoFull size="small" />
            <p className="text-text-secondary text-xs mt-3 leading-relaxed">AI-powered import/export platform for Indian traders.</p>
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
              ].map(t => (
                <li key={t.label}><Link href={t.href} className="text-text-secondary text-xs hover:text-teal transition-colors">{t.label}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-heading font-bold text-text-primary mb-4 text-sm">Legal</h4>
            <ul className="space-y-2">
              {[
                { label: 'Terms of Service', href: '/terms' },
                { label: 'Privacy Policy', href: '/privacy' },
                { label: 'Disclaimer', href: '/disclaimer' },
                { label: 'Refund Policy', href: '/refund' },
              ].map(t => (
                <li key={t.label}><Link href={t.href} className="text-text-secondary text-xs hover:text-teal transition-colors">{t.label}</Link></li>
              ))}
            </ul>
          </div>
        </div>
        <div className="max-w-6xl mx-auto mt-12 pt-8 border-t border-border-light flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-text-secondary text-xs">Made with ❤️ in India 🇮🇳</p>
          <p className="text-text-secondary text-xs">© 2025 TradeAI India. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
