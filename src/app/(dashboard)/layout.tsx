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
  LayoutDashboard, Store, UserCircle, LogOut, Menu, X, Settings, ChevronDown, ChevronLeft,
  MessageSquare, TrendingUp, FileSearch, Building2, ShieldCheck, Route,
  FileText, ClipboardCheck, Globe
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
  { href: '/tools/document-generator', icon: FileText, label: 'Document Generator' },
  { href: '/tools/customs-assistant', icon: ClipboardCheck, label: 'Customs Assistant' },
  { href: '/tools/fta-finder', icon: Globe, label: 'FTA Benefit Finder' },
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

// Sidebar nav content — reused in both desktop sidebar and mobile drawer
function SidebarNav({ pathname, unreadMessages, onItemClick, collapsed }: {
  pathname: string;
  unreadMessages: number;
  onItemClick?: () => void;
  collapsed?: boolean;
}) {
  return (
    <nav className="flex-1 py-4 px-3 space-y-0.5 overflow-y-auto">
      {toolLinks.map((item) => {
        if ('divider' in item && item.divider) {
          if (collapsed) return <div key={item.label} className="pt-4 pb-1" />;
          return (
            <div key={item.label} className="pt-5 pb-1.5 px-3">
              <span className="text-gray-text/60 text-[10px] font-bold uppercase tracking-widest">{item.label}</span>
            </div>
          );
        }
        const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href!));
        const Icon = item.icon!;
        return (
          <Link key={item.href} href={item.href!} onClick={onItemClick}
            className={`group flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all relative ${
              isActive
                ? 'bg-saffron/10 text-saffron border-l-2 border-saffron'
                : 'text-gray-text hover:text-white-off hover:bg-white/5'
            } ${collapsed ? 'justify-center px-2' : ''}`}
            title={collapsed ? item.label : undefined}
          >
            <Icon size={18} className="flex-shrink-0" />
            {!collapsed && (
              <>
                <span className="truncate">{item.label}</span>
                {item.href === '/messages' && unreadMessages > 0 && (
                  <span className="ml-auto min-w-[18px] h-[18px] rounded-full bg-saffron text-white text-[10px] font-bold flex items-center justify-center px-1">
                    {unreadMessages > 9 ? '9+' : unreadMessages}
                  </span>
                )}
              </>
            )}
            {collapsed && item.href === '/messages' && unreadMessages > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[14px] h-[14px] rounded-full bg-saffron text-white text-[8px] font-bold flex items-center justify-center px-0.5">
                {unreadMessages > 9 ? '9+' : unreadMessages}
              </span>
            )}
            {/* Tooltip on collapsed hover */}
            {collapsed && (
              <span className="absolute left-full ml-2 px-2 py-1 rounded-md bg-navy-light border border-white/10 text-xs text-white-off whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50 shadow-lg">
                {item.label}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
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
    const interval = setInterval(fetchUnread, 30000);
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
    <div className="min-h-screen bg-navy font-body">
      {/* ═══ MOBILE DRAWER (< lg) ═══ */}
      <AnimatePresence>
        {sidebarOpen && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setSidebarOpen(false)}
            />
            <motion.aside
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="relative w-72 h-full bg-navy-light border-r border-white/8 flex flex-col overflow-y-auto shadow-2xl shadow-black/40"
            >
              <div className="flex items-center justify-between px-5 h-14 border-b border-white/8">
                <LogoMark />
                <button onClick={() => setSidebarOpen(false)} className="text-gray-text hover:text-white-off p-1.5 rounded-lg hover:bg-white/5 transition-colors">
                  <X size={20} />
                </button>
              </div>
              <SidebarNav pathname={pathname} unreadMessages={unreadMessages} onItemClick={() => setSidebarOpen(false)} />
              <div className="p-3 border-t border-white/8">
                <button
                  onClick={() => signOut({ callbackUrl: '/' })}
                  className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-gray-text hover:text-red-400 hover:bg-red-400/5 w-full transition-all"
                >
                  <LogOut size={18} /> Sign Out
                </button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* ═══ MAIN LAYOUT ═══ */}
      <div className="flex h-screen overflow-hidden">
        {/* ═══ DESKTOP SIDEBAR (≥ lg) — Always visible ═══ */}
        <aside
          className={`hidden lg:flex flex-col bg-navy-light border-r border-white/8 flex-shrink-0 transition-all duration-300 ${
            sidebarCollapsed ? 'w-[60px]' : 'w-[240px] 2xl:w-[280px]'
          }`}
        >
          {/* Sidebar header */}
          <div className={`flex items-center h-14 border-b border-white/8 px-4 ${sidebarCollapsed ? 'justify-center' : 'justify-between'}`}>
            {!sidebarCollapsed && <LogoMark />}
            {sidebarCollapsed && <LogoIcon />}
            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="text-gray-text hover:text-white-off p-1 rounded-lg hover:bg-white/5 transition-colors"
              title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              <ChevronLeft size={16} className={`transition-transform duration-300 ${sidebarCollapsed ? 'rotate-180' : ''}`} />
            </button>
          </div>

          <SidebarNav pathname={pathname} unreadMessages={unreadMessages} collapsed={sidebarCollapsed} />

          {/* Sign out */}
          <div className="p-3 border-t border-white/8">
            <button
              onClick={() => signOut({ callbackUrl: '/' })}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-gray-text hover:text-red-400 hover:bg-red-400/5 w-full transition-all ${sidebarCollapsed ? 'justify-center px-2' : ''}`}
              title={sidebarCollapsed ? 'Sign Out' : undefined}
            >
              <LogOut size={18} />
              {!sidebarCollapsed && <span>Sign Out</span>}
            </button>
          </div>
        </aside>

        {/* ═══ CONTENT AREA ═══ */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {/* Top bar */}
          <header className="sticky top-0 z-20 h-14 glass border-b border-white/8 flex items-center justify-between px-4 md:px-6 flex-shrink-0">
            <div className="flex items-center gap-3">
              {/* Hamburger — mobile only */}
              <button className="lg:hidden text-gray-text hover:text-white-off p-1.5 rounded-lg hover:bg-white/5 transition-colors" onClick={() => setSidebarOpen(true)}>
                <Menu size={22} />
              </button>
              <h1 className="font-heading font-bold text-lg text-white-off hidden sm:block truncate">
                {toolLinks.find(l => l.href === pathname)?.label || 'Dashboard'}
              </h1>
            </div>

            <div className="flex items-center gap-3">
              <CurrencySelector />
              <span className={`text-xs px-2.5 py-1 rounded-full font-medium hidden sm:inline-flex ${kycBadge.color}`}>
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

          {/* Page content — scrollable */}
          <main className="flex-1 overflow-y-auto p-4 md:p-6">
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
    </div>
  );
}
