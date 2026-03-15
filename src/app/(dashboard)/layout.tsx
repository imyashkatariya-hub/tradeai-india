'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import { redirect } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { LogoIcon, LogoMark } from '@/components/Logo';
import {
  Search, Calculator, FileCheck, DollarSign, Users, Ship,
  Package, Shield, BarChart3, Landmark, MessageCircle,
  LayoutDashboard, Store, UserCircle, LogOut, Menu, X, Settings, ChevronDown,
  MessageSquare, TrendingUp, FileSearch, Building2, ShieldCheck, Route
} from 'lucide-react';
import { useState, useEffect } from 'react';
import CurrencySelector from '@/components/CurrencySelector';

const toolLinks = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/tradeguide', icon: MessageCircle, label: 'TradeGuide AI' },
  { divider: true, label: 'AI Tools' },
  { href: '/tools/hs-code', icon: Search, label: 'HS Code Classifier' },
  { href: '/tools/duty-calculator', icon: Calculator, label: 'Duty Calculator' },
  { href: '/tools/document-checker', icon: FileCheck, label: 'Document Checker' },
  { href: '/tools/landed-cost', icon: DollarSign, label: 'Landed Cost' },
  { href: '/tools/buyer-finder', icon: Users, label: 'Buyer Finder' },
  { href: '/tools/sanctions-checker', icon: Shield, label: 'Sanctions Checker' },
  { href: '/tools/freight-predictor', icon: Ship, label: 'Freight Predictor' },
  { href: '/tools/packaging-compliance', icon: Package, label: 'Packaging Compliance' },
  { href: '/tools/trade-intelligence', icon: BarChart3, label: 'Trade Intelligence' },
  { href: '/tools/trade-finance', icon: Landmark, label: 'Trade Finance' },
  { divider: true, label: 'Expert Tools' },
  { href: '/tools/trade-intelligence-pro', icon: TrendingUp, label: 'Trade Intel Pro' },
  { href: '/tools/smart-doc-processor', icon: FileSearch, label: 'Smart Doc Processor' },
  { href: '/tools/icegate-dgft', icon: Building2, label: 'ICEGATE & DGFT Hub' },
  { href: '/tools/compliance-dashboard', icon: ShieldCheck, label: 'Compliance Dashboard' },
  { href: '/tools/supply-chain', icon: Route, label: 'Supply Chain' },
  { divider: true, label: 'Platform' },
  { href: '/marketplace', icon: Store, label: 'Marketplace' },
  { href: '/messages', icon: MessageSquare, label: 'Messages' },
  { href: '/profile', icon: UserCircle, label: 'Profile' },
  { href: '/settings', icon: Settings, label: 'Settings' },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [unreadMessages, setUnreadMessages] = useState(0);

  useEffect(() => {
    const fetchUnread = async () => {
      try {
        const res = await fetch('/api/messages/unread');
        const data = await res.json();
        setUnreadMessages(data.count || 0);
      } catch {}
    };
    fetchUnread();
    const interval = setInterval(fetchUnread, 30000); // Check every 30s
    return () => clearInterval(interval);
  }, []);

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-navy flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center gap-4"
        >
          <div className="w-10 h-10 border-2 border-saffron/30 border-t-saffron rounded-full animate-spin" />
          <span className="text-gray-text text-sm">Loading TradeAI...</span>
        </motion.div>
      </div>
    );
  }

  if (status === 'unauthenticated') {
    redirect(`/login?callbackUrl=${encodeURIComponent(pathname)}`);
  }

  const user = session?.user as Record<string, unknown> | undefined;
  const kycBadge = {
    NONE: { label: 'Unverified', color: 'text-gray-text bg-white/5 border border-white/10' },
    BASIC: { label: 'Basic', color: 'text-blue-light bg-blue-brand/10 border border-blue-brand/20' },
    BUSINESS: { label: 'Verified', color: 'text-green-light bg-green-brand/10 border border-green-light/20' },
    PREMIUM: { label: 'Trusted', color: 'text-gold bg-gold/10 border border-gold/20' },
    ELITE: { label: 'Elite', color: 'text-saffron bg-saffron/10 border border-saffron/20' },
  }[(user?.kycStatus as string) || 'NONE'] || { label: 'Unverified', color: 'text-gray-text bg-white/5 border border-white/10' };

  return (
    <div className="min-h-screen bg-navy flex font-body">
      {/* Sidebar - Desktop */}
      <aside className="hidden lg:flex flex-col w-64 bg-navy-light/80 backdrop-blur-xl border-r border-white/8 fixed inset-y-0 left-0 z-30">
        {/* Logo */}
        <div className="flex items-center px-5 h-16 border-b border-white/8">
          <LogoMark />
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-0.5">
          {toolLinks.map((item) => {
            if ('divider' in item && item.divider) {
              return (
                <div key={item.label} className="pt-5 pb-1.5 px-3">
                  <span className="text-gray-text/60 text-[10px] font-bold uppercase tracking-widest">{item.label}</span>
                </div>
              );
            }

            const isActive = pathname === item.href;
            const Icon = item.icon!;

            return (
              <Link
                key={item.href}
                href={item.href!}
                className={`relative flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'text-saffron'
                    : 'text-gray-text hover:text-white-off hover:bg-white/[0.04]'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="sidebar-active"
                    className="absolute inset-0 bg-saffron/10 border border-saffron/20 rounded-lg"
                    transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-3 flex-1">
                  <Icon size={18} />
                  {item.label}
                </span>
                {item.href === '/messages' && unreadMessages > 0 && (
                  <span className="relative z-10 min-w-[18px] h-[18px] rounded-full bg-saffron text-white text-[10px] font-bold flex items-center justify-center px-1">
                    {unreadMessages > 9 ? '9+' : unreadMessages}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* User section */}
        <div className="p-3 border-t border-white/8">
          <button
            onClick={() => signOut({ callbackUrl: '/' })}
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-gray-text hover:text-red-400 hover:bg-red-400/5 w-full transition-all"
          >
            <LogOut size={18} /> Sign Out
          </button>
        </div>
      </aside>

      {/* Sidebar - Mobile overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <div className="lg:hidden fixed inset-0 z-40">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setSidebarOpen(false)}
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="relative w-72 h-full bg-navy-light border-r border-white/8 flex flex-col overflow-y-auto"
            >
              <div className="flex items-center justify-between px-5 h-16 border-b border-white/8">
                <LogoMark />
                <button onClick={() => setSidebarOpen(false)} className="text-gray-text hover:text-white-off p-1 rounded-lg hover:bg-white/5 transition-colors">
                  <X size={20} />
                </button>
              </div>
              <nav className="flex-1 py-4 px-3 space-y-0.5">
                {toolLinks.map((item) => {
                  if ('divider' in item && item.divider) {
                    return (
                      <div key={item.label} className="pt-5 pb-1.5 px-3">
                        <span className="text-gray-text/60 text-[10px] font-bold uppercase tracking-widest">{item.label}</span>
                      </div>
                    );
                  }
                  const isActive = pathname === item.href;
                  const Icon = item.icon!;
                  return (
                    <Link key={item.href} href={item.href!} onClick={() => setSidebarOpen(false)}
                      className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                        isActive ? 'bg-saffron/10 text-saffron border border-saffron/20' : 'text-gray-text hover:text-white-off hover:bg-white/5'
                      }`}>
                      <Icon size={18} /> {item.label}
                    </Link>
                  );
                })}
              </nav>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main area */}
      <div className="flex-1 lg:ml-64 min-h-screen flex flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-20 h-16 glass border-b border-white/8 flex items-center justify-between px-4 md:px-8">
          <div className="flex items-center gap-4">
            <button className="lg:hidden text-gray-text hover:text-white-off p-1.5 rounded-lg hover:bg-white/5 transition-colors" onClick={() => setSidebarOpen(true)}>
              <Menu size={22} />
            </button>
            <h1 className="font-heading font-bold text-lg text-white-off hidden sm:block">
              {toolLinks.find(l => l.href === pathname)?.label || 'Dashboard'}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <CurrencySelector />
            <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${kycBadge.color}`}>
              {kycBadge.label}
            </span>

            <div className="relative">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-2 text-gray-text hover:text-white-off transition-colors p-1 rounded-lg hover:bg-white/5"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-saffron to-saffron-light flex items-center justify-center text-sm font-semibold text-white shadow-md shadow-saffron/20">
                  {(user?.name as string)?.[0]?.toUpperCase() || 'U'}
                </div>
                <span className="hidden md:block text-sm font-medium text-white-off">
                  {user?.name as string || 'User'}
                </span>
                <ChevronDown size={14} className={`transition-transform duration-200 ${userMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              <AnimatePresence>
                {userMenuOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setUserMenuOpen(false)} />
                    <motion.div
                      initial={{ opacity: 0, y: -8, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -8, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 mt-2 w-52 glass rounded-xl shadow-2xl shadow-black/30 py-2 z-20"
                    >
                      <div className="px-4 py-2.5 border-b border-white/8">
                        <p className="text-white-off text-sm font-medium">{user?.name as string}</p>
                        <p className="text-gray-text text-xs mt-0.5">{user?.email as string}</p>
                      </div>
                      <Link href="/profile" className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-text hover:text-white-off hover:bg-white/5 transition-colors" onClick={() => setUserMenuOpen(false)}>
                        <UserCircle size={16} /> Profile
                      </Link>
                      <Link href="/settings" className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-text hover:text-white-off hover:bg-white/5 transition-colors" onClick={() => setUserMenuOpen(false)}>
                        <Settings size={16} /> Settings
                      </Link>
                      <div className="my-1 border-t border-white/8" />
                      <button onClick={() => signOut({ callbackUrl: '/' })} className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-400 hover:bg-red-400/5 w-full transition-colors">
                        <LogOut size={16} /> Sign Out
                      </button>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Page content with transition */}
        <main className="flex-1 p-4 md:p-8">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 0.61, 0.36, 1] }}
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
