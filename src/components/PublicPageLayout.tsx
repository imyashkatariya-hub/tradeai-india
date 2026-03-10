'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { LogoFull } from '@/components/Logo';
import { ArrowLeft } from 'lucide-react';

export default function PublicPageLayout({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-navy">
      {/* Background effects */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute inset-0" style={{
          backgroundImage: 'linear-gradient(rgba(26,94,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(26,94,255,0.04) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }} />
        <div className="absolute inset-0" style={{
          background: 'radial-gradient(ellipse 80% 60% at 10% 20%, rgba(26,94,255,0.08) 0%, transparent 60%), radial-gradient(ellipse 60% 50% at 90% 80%, rgba(255,111,0,0.05) 0%, transparent 55%)',
        }} />
      </div>

      {/* Navbar */}
      <motion.nav
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 md:px-12 h-[68px] glass border-b border-white/8"
      >
        <Link href="/" className="no-underline">
          <LogoFull />
        </Link>
        <div className="flex items-center gap-4">
          <Link href="/" className="text-gray-text text-sm font-medium hover:text-white-off transition-colors flex items-center gap-1.5">
            <ArrowLeft size={16} /> Home
          </Link>
          <Link href="/login" className="text-gray-text text-sm font-medium hover:text-white-off transition-colors hidden sm:block">Login</Link>
          <Link href="/register" className="bg-saffron hover:bg-saffron-light text-white px-4 py-2 rounded-lg font-semibold text-sm transition-all">
            Start Free →
          </Link>
        </div>
      </motion.nav>

      {/* Page Header */}
      <section className="relative z-10 pt-32 pb-12 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <h1 className="font-heading text-4xl md:text-5xl font-extrabold text-white-off">{title}</h1>
            {subtitle && <p className="text-gray-text mt-4 text-lg max-w-2xl mx-auto">{subtitle}</p>}
          </motion.div>
        </div>
      </section>

      {/* Page Content */}
      <section className="relative z-10 pb-24 px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="max-w-4xl mx-auto"
        >
          {children}
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/8 py-16 px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
          <div>
            <h4 className="font-heading font-bold text-white-off mb-4">AI Tools</h4>
            <ul className="space-y-2">
              {['HS Code Classifier', 'Duty Calculator', 'Document Checker', 'Landed Cost', 'Buyer Finder'].map(t => (
                <li key={t}><Link href="/register" className="text-gray-text text-sm hover:text-white-off transition-colors">{t}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-heading font-bold text-white-off mb-4">More Tools</h4>
            <ul className="space-y-2">
              {['Sanctions Checker', 'Freight Predictor', 'Packaging Compliance', 'Trade Intelligence', 'Trade Finance'].map(t => (
                <li key={t}><Link href="/register" className="text-gray-text text-sm hover:text-white-off transition-colors">{t}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-heading font-bold text-white-off mb-4">Company</h4>
            <ul className="space-y-2">
              {[
                { label: 'About Us', href: '/about' },
                { label: 'Pricing', href: '/pricing' },
                { label: 'Blog', href: '/blog' },
                { label: 'Careers', href: '/careers' },
                { label: 'Contact', href: '/contact' },
              ].map(t => (
                <li key={t.label}><Link href={t.href} className="text-gray-text text-sm hover:text-white-off transition-colors">{t.label}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-heading font-bold text-white-off mb-4">Legal</h4>
            <ul className="space-y-2">
              {[
                { label: 'Terms of Service', href: '/terms' },
                { label: 'Privacy Policy', href: '/privacy' },
                { label: 'Disclaimer', href: '/disclaimer' },
                { label: 'Refund Policy', href: '/refund' },
              ].map(t => (
                <li key={t.label}><Link href={t.href} className="text-gray-text text-sm hover:text-white-off transition-colors">{t.label}</Link></li>
              ))}
            </ul>
          </div>
        </div>
        <div className="max-w-6xl mx-auto mt-12 pt-8 border-t border-white/8 flex flex-col md:flex-row items-center justify-between gap-4">
          <LogoFull size="small" />
          <p className="text-gray-text text-sm">© 2025 TradeAI India. All rights reserved. Made in India 🇮🇳</p>
        </div>
      </footer>
    </div>
  );
}
