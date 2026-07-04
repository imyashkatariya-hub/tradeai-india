'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import { redirect } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { LogoIcon, LogoMark } from '@/components/Logo';
import {
  Search, MessageCircle,
  LayoutDashboard, Store, UserCircle, LogOut, Menu, X, Settings, ChevronDown, ChevronLeft,
  MessageSquare, Package,
  ClipboardCheck, FileText, Globe, Lock, Star, Zap, Bell, Sparkles
} from 'lucide-react';
import { useState, useEffect, useCallback } from 'react';
import CurrencySelector from '@/components/CurrencySelector';
import { isFreeTool, TIER_CONFIG, type SubscriptionTier, TOOL_NAMES } from '@/lib/access-control';

// ── Free tools section ──
const freeToolLinks = [
  { href: '/tools/hs-code', image: '/icons/3d/hs-code.png', label: 'HS Code Classifier', toolId: 'hs-code' },
  { href: '/tools/duty-calculator', image: '/icons/3d/duty-calc.png', label: 'Duty Calculator', toolId: 'duty-calculator' },
  { href: '/tools/document-checker', image: '/icons/3d/doc-checker.png', label: 'Document Checker', toolId: 'document-checker' },
  { href: '/tools/landed-cost', image: '/icons/3d/landed-cost.png', label: 'Landed / Export Cost', toolId: 'landed-cost' },
  { href: '/tools/sanctions-checker', image: '/icons/3d/sanctions.png', label: 'Sanctions Checker', toolId: 'sanctions-checker' },
  { href: '/tools/freight-predictor', image: '/icons/3d/freight.png', label: 'Freight Predictor', toolId: 'freight-predictor' },
  { href: '/tools/packaging-compliance', image: '/icons/3d/packaging.png', label: 'Packaging Compliance', toolId: 'packaging-compliance' },
  { href: '/tools/trade-intelligence', image: '/icons/3d/trade-intel.png', label: 'Trade Intelligence', toolId: 'trade-intelligence' },
  { href: '/tools/market-opportunity', image: '/icons/3d/market-finder.png', label: 'Market Finder', toolId: 'market-opportunity' },
];

// ── Locked/PRO tools section ──
const lockedToolLinks = [
  { href: '/tools/buyer-finder', image: '/icons/3d/buyer-finder.png', label: 'Buyer/Supplier Finder', toolId: 'buyer-finder' },
  { href: '/tools/trade-finance', image: '/icons/3d/trade-finance.png', label: 'Trade Finance', toolId: 'trade-finance' },
  { href: '/tools/document-generator', image: '/icons/3d/doc-generator.png', label: 'Document Generator', toolId: 'document-generator' },
  { href: '/tools/customs-assistant', image: '/icons/3d/customs.png', label: 'Customs Assistant', toolId: 'customs-assistant' },
  { href: '/tools/fta-finder', image: '/icons/3d/fta-finder.png', label: 'FTA Benefit Finder', toolId: 'fta-finder' },
  { href: '/tools/shipment-search', image: '/icons/3d/trade-intel-pro.png', label: 'Shipment Search', toolId: 'shipment-search', badge: 'NEW' },
  { href: '/tools/trade-intelligence-pro', image: '/icons/3d/trade-intel-pro.png', label: 'Trade Intel Pro', toolId: 'trade-intelligence-pro' },
  { href: '/tools/smart-doc-processor', image: '/icons/3d/smart-doc.png', label: 'Smart Doc Processor', toolId: 'smart-doc-processor' },
  { href: '/tools/icegate-dgft', image: '/icons/3d/icegate.png', label: 'ICEGATE & DGFT', toolId: 'icegate-dgft' },
  { href: '/tools/compliance-dashboard', image: '/icons/3d/compliance.png', label: 'Compliance Dashboard', toolId: 'compliance-dashboard' },
  { href: '/tools/supply-chain', image: '/icons/3d/supply-chain.png', label: 'Supply Chain', toolId: 'supply-chain' },
];

const platformLinks = [
  { href: '/marketplace', image: '/icons/3d/sidebar-store.png', label: 'Marketplace' },
  { href: '/my-listings', image: '/icons/3d/my-listings.png', label: 'My Listings' },
  { href: '/messages', image: '/icons/3d/messages-inbox.png', label: 'Messages' },
  { href: '/profile', image: '/icons/3d/profile-user.png', label: 'Profile' },
  { href: '/settings', image: '/icons/3d/settings-gear.png', label: 'Settings' },
];

// ── Buyer-specific sidebar links ──
const buyerPlatformLinks = [
  { href: '/marketplace', image: '/icons/3d/sidebar-store.png', label: 'Marketplace' },
  { href: '/marketplace/buying-requirements', image: '/icons/3d/doc-checker.png', label: 'Buying Requirements' },
  { href: '/marketplace/post-requirement', image: '/icons/3d/doc-generator.png', label: 'Post Requirement' },
  { href: '/messages', image: '/icons/3d/messages-inbox.png', label: 'Messages' },
  { href: '/profile', image: '/icons/3d/profile-user.png', label: 'Profile' },
  { href: '/settings', image: '/icons/3d/settings-gear.png', label: 'Settings' },
];

// ── Upgrade Modal ──
function UpgradeModal({ toolName, onClose }: { toolName: string; onClose: () => void }) {
  const benefits = [
    'Unlimited queries on all 8 free tools',
    'Access to Buyer/Supplier Finder',
    'Access to Trade Finance tools',
    'Access to Document Generator',
    'Priority TradeGuide support',
    'PDF exports with company branding',
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        className="relative bg-white rounded-xl p-8 max-w-md w-full shadow-xl"
      >
        <button onClick={onClose} className="absolute top-4 right-4 text-[#999] hover:text-[#373737] p-2 rounded-lg hover:bg-[#F5F5F5] transition-colors" aria-label="Close">
          <X size={18} />
        </button>

        <div className="text-center">
          <div className="w-14 h-14 rounded-xl bg-[#2563EB] flex items-center justify-center mx-auto mb-4">
            <Star size={26} className="text-white" />
          </div>
          <h3 className="text-xl font-bold text-[#373737] mb-2">Upgrade to Pro</h3>
          <p className="text-[#999] text-sm mb-5">
            <strong className="text-[#373737]">{toolName}</strong> is a Pro feature. Upgrade to get:
          </p>

          <div className="text-left space-y-2.5 mb-6">
            {benefits.map(b => (
              <div key={b} className="flex items-center gap-2.5 text-sm text-[#666]">
                <span className="text-[#2563EB] text-xs">&#10003;</span>
                <span>{b}</span>
              </div>
            ))}
          </div>

          <p className="text-[#373737] text-sm font-semibold mb-4">Starting at ₹999/month</p>

          <div className="space-y-2.5">
            <Link
              href="/pricing"
              className="flex items-center justify-center gap-2 bg-[#2563EB] text-white px-6 py-3 rounded-lg font-semibold hover:bg-[#1d4ed8] transition-colors w-full"
              onClick={onClose}
            >
              <Zap size={18} /> Upgrade Now
            </Link>
            <button onClick={onClose} className="w-full text-[#999] text-sm py-2 hover:text-[#2563EB] transition-colors">
              Maybe Later
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

// ── Query Limit Modal ──
function LimitReachedModal({ type, resetDate, onClose }: { type: 'tool' | 'bot'; resetDate: string; onClose: () => void }) {
  const d = new Date(resetDate);
  const daysLeft = Math.max(0, Math.ceil((d.getTime() - Date.now()) / (1000 * 60 * 60 * 24)));
  const formattedDate = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative bg-white rounded-xl p-8 max-w-md w-full shadow-xl"
      >
        <button onClick={onClose} className="absolute top-4 right-4 text-[#999] hover:text-[#2563EB] p-2 rounded-lg hover:bg-[#F5F5F5] transition-colors" aria-label="Close"><X size={18} /></button>
        <div className="text-center">
          <h3 className="text-xl font-bold text-[#373737] mb-2">
            You&apos;ve used all 10 free {type === 'bot' ? 'conversations' : 'queries'}
          </h3>
          <p className="text-[#999] text-sm mb-5">
            Your queries reset in <strong className="text-[#373737]">{daysLeft} days</strong> ({formattedDate})
          </p>
          <p className="text-[#999] text-sm mb-5">Don&apos;t want to wait? Upgrade to Pro for unlimited queries.</p>
          <div className="space-y-2.5">
            <Link href="/pricing" onClick={onClose}
              className="flex items-center justify-center gap-2 bg-[#2563EB] text-white px-6 py-3 rounded-lg font-semibold hover:bg-[#1d4ed8] transition-colors w-full">
              <Zap size={18} /> Upgrade Now — ₹999/month
            </Link>
            <button onClick={onClose} className="w-full text-[#999] text-sm py-2 hover:text-[#2563EB] transition-colors">
              I&apos;ll Wait
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

// Sidebar nav content — reused in both desktop sidebar and mobile drawer
function SidebarNav({ pathname, unreadMessages, onItemClick, collapsed, tier, onLockedClick, userType }: {
  pathname: string;
  unreadMessages: number;
  onItemClick?: () => void;
  collapsed?: boolean;
  tier: SubscriptionTier;
  onLockedClick: (toolName: string) => void;
  userType?: string;
}) {
  const userHasAccess = (toolId: string) => {
    const config = TIER_CONFIG[tier];
    return config.allowedTools.includes(toolId);
  };

  const renderLink = (item: { href: string; image: string; label: string; toolId?: string }, locked: boolean) => {
    const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));

    if (locked && !userHasAccess(item.toolId || '')) {
      return (
        <button
          key={item.href}
          onClick={() => onLockedClick(item.label)}
          className={`group flex items-center gap-3 px-3 py-2 rounded-lg text-[14px] font-medium transition-all w-full text-[#999] hover:text-[#666] hover:bg-[#F5F5F5] ${collapsed ? 'justify-center px-1.5' : ''}`}
          title={collapsed ? `${item.label} (PRO)` : undefined}
        >
          <div className="relative flex-shrink-0">
            <Image src={item.image} alt={item.label} width={collapsed ? 24 : 20} height={collapsed ? 24 : 20} className="opacity-40" />
            <Lock size={8} className="absolute -bottom-0.5 -right-0.5 text-[#F59E0B]" />
          </div>
          {!collapsed && (
            <>
              <span className="truncate opacity-60">{item.label}</span>
              <span className="ml-auto text-[9px] font-bold text-[#F59E0B] bg-[#FEF3C7] px-1.5 py-0.5 rounded-full">PRO</span>
            </>
          )}
        </button>
      );
    }

    return (
      <Link key={item.href} href={item.href} onClick={onItemClick}
        className={`group flex items-center gap-3 px-3 py-2 rounded-lg text-[14px] font-medium transition-all relative ${
          isActive
            ? 'bg-[#2563EB]/10 text-[#2563EB] font-semibold'
            : 'text-[#373737] hover:bg-[#F5F5F5]'
        } ${collapsed ? 'justify-center px-1.5' : ''}`}
        title={collapsed ? item.label : undefined}
      >
        <Image src={item.image} alt={item.label} width={collapsed ? 24 : 20} height={collapsed ? 24 : 20} className="flex-shrink-0" />
        {!collapsed && <span className="truncate">{item.label}</span>}
        {collapsed && (
          <span className="absolute left-full ml-2 px-2 py-1 rounded-md bg-[#373737] text-xs text-white whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50 shadow-lg">
            {item.label}
          </span>
        )}
      </Link>
    );
  };

  const isBuyer = userType === 'global_buyer';
  const activePlatformLinks = isBuyer ? buyerPlatformLinks : platformLinks;

  return (
    <nav className="flex-1 py-3 px-3 space-y-0.5 overflow-y-auto scrollbar-hide">
      {/* Dashboard */}
      <Link href="/dashboard" onClick={onItemClick}
        className={`group flex items-center gap-3 px-3 py-2 rounded-lg text-[14px] font-medium transition-all ${
          pathname === '/dashboard' ? 'bg-[#2563EB]/10 text-[#2563EB] font-semibold' : 'text-[#373737] hover:bg-[#F5F5F5]'
        } ${collapsed ? 'justify-center px-1.5' : ''}`}
        title={collapsed ? 'Dashboard' : undefined}>
        <Image src="/icons/3d/sidebar-dashboard.png" alt="Dashboard" width={collapsed ? 24 : 20} height={collapsed ? 24 : 20} className="flex-shrink-0" />
        {!collapsed && <span>Dashboard</span>}
      </Link>

      {/* TradeGuide AI — only for exporters */}
      {!isBuyer && (
        <Link href="/tradeguide" onClick={onItemClick}
          className={`group flex items-center gap-3 px-3 py-2 rounded-lg text-[14px] font-medium transition-all ${
            pathname === '/tradeguide' ? 'bg-[#2563EB]/10 text-[#2563EB] font-semibold' : 'text-[#373737] hover:bg-[#F5F5F5]'
          } ${collapsed ? 'justify-center px-1.5' : ''}`}
          title={collapsed ? 'TradeGuide AI' : undefined}>
          <Image src="/icons/3d/tradeguide-bot.png" alt="TradeGuide AI" width={collapsed ? 24 : 20} height={collapsed ? 24 : 20} className="flex-shrink-0" />
          {!collapsed && <span>TradeGuide AI</span>}
        </Link>
      )}

      {/* AI Trade Advisor — guided end-to-end workflow */}
      {!isBuyer && (
        <Link href="/trade-advisor" onClick={onItemClick}
          className={`group flex items-center gap-3 px-3 py-2 rounded-lg text-[14px] font-medium transition-all ${
            pathname === '/trade-advisor' ? 'bg-[#2563EB]/10 text-[#2563EB] font-semibold' : 'text-[#373737] hover:bg-[#F5F5F5]'
          } ${collapsed ? 'justify-center px-1.5' : ''}`}
          title={collapsed ? 'AI Trade Advisor' : undefined}>
          <Sparkles size={collapsed ? 24 : 18} className="flex-shrink-0 text-purple-600" />
          {!collapsed && (
            <span className="flex-1 flex items-center justify-between">
              AI Trade Advisor
              <span className="text-[9px] font-bold bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded">NEW</span>
            </span>
          )}
        </Link>
      )}

      {/* AI Tools — only for exporters */}
      {!isBuyer && (
        <>
          {!collapsed && (
            <div className="pt-5 pb-1.5 px-3">
              <span className="text-[11px] text-[#999] uppercase tracking-wider font-semibold">AI Tools</span>
            </div>
          )}
          {collapsed && <div className="pt-3 pb-1 mx-auto w-6 border-t border-gray-200" />}
          {freeToolLinks.map(item => renderLink(item, false))}

          {!collapsed && (
            <div className="pt-5 pb-1.5 px-3">
              <span className="text-[11px] text-[#999] uppercase tracking-wider font-semibold flex items-center gap-1.5">
                PRO Tools <Lock size={9} className="text-[#F59E0B]" />
              </span>
            </div>
          )}
          {collapsed && <div className="pt-3 pb-1 mx-auto w-6 border-t border-gray-200" />}
          {lockedToolLinks.map(item => renderLink(item, true))}
        </>
      )}

      {/* Platform */}
      {!collapsed && (
        <div className="pt-5 pb-1.5 px-3">
          <span className="text-[11px] text-[#999] uppercase tracking-wider font-semibold">
            {isBuyer ? 'Buyer Hub' : 'Platform'}
          </span>
        </div>
      )}
      {collapsed && <div className="pt-3 pb-1 mx-auto w-6 border-t border-gray-200" />}
      {activePlatformLinks.map((item) => {
        const isActive = pathname === item.href;
        return (
          <Link key={item.href} href={item.href} onClick={onItemClick}
            className={`group flex items-center gap-3 px-3 py-2 rounded-lg text-[14px] font-medium transition-all relative ${
              isActive ? 'bg-[#2563EB]/10 text-[#2563EB] font-semibold' : 'text-[#373737] hover:bg-[#F5F5F5]'
            } ${collapsed ? 'justify-center px-1.5' : ''}`}
            title={collapsed ? item.label : undefined}>
            <Image src={item.image} alt={item.label} width={collapsed ? 24 : 20} height={collapsed ? 24 : 20} className="flex-shrink-0" />
            {!collapsed && (
              <>
                <span className="truncate">{item.label}</span>
                {item.href === '/messages' && unreadMessages > 0 && (
                  <span className="ml-auto min-w-[18px] h-[18px] rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center px-1">
                    {unreadMessages > 9 ? '9+' : unreadMessages}
                  </span>
                )}
              </>
            )}
            {collapsed && item.href === '/messages' && unreadMessages > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[14px] h-[14px] rounded-full bg-red-500 text-white text-[8px] font-bold flex items-center justify-center px-0.5">
                {unreadMessages > 9 ? '9+' : unreadMessages}
              </span>
            )}
          </Link>
        );
      })}

      {/* Register as Global Buyer — only for non-buyer users */}
      {!isBuyer && !collapsed && (
        <div className="px-3 pt-3">
          <Link href="/register/buyer" onClick={onItemClick}
            className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-[#2563EB] hover:bg-[#2563EB]/10 transition-all border border-[#2563EB]/20 hover:border-[#2563EB]/40">
            <Globe size={16} className="flex-shrink-0" />
            <span>Register as Global Buyer</span>
          </Link>
        </div>
      )}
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
  const [upgradeModal, setUpgradeModal] = useState<string | null>(null);
  const [queryStatus, setQueryStatus] = useState<{
    tier: string; isUnlimited: boolean;
    toolQueries: { used: number; remaining: number | null; limit: number | null };
    botQueries: { used: number; remaining: number | null; limit: number | null };
    daysUntilReset: number | null; cycleResetDate: string | null;
  } | null>(null);
  const [showWelcome, setShowWelcome] = useState(false);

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

  // Fetch query status
  const fetchQueryStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/user/query-status');
      if (res.ok) {
        const data = await res.json();
        setQueryStatus(data);
      }
    } catch {}
  }, []);

  useEffect(() => {
    fetchQueryStatus();
    const interval = setInterval(fetchQueryStatus, 60000);
    return () => clearInterval(interval);
  }, [fetchQueryStatus]);

  // Show welcome banner for new free users
  useEffect(() => {
    if (queryStatus?.tier === 'FREE') {
      const dismissed = localStorage.getItem('tradeai_welcome_dismissed');
      if (!dismissed) setShowWelcome(true);
    }
  }, [queryStatus]);

  const dismissWelcome = () => {
    setShowWelcome(false);
    localStorage.setItem('tradeai_welcome_dismissed', 'true');
  };

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-2 border-[#2563EB]/30 border-t-[#2563EB] rounded-full animate-spin" />
          <span className="text-[#999] text-sm">Loading TradeAI...</span>
        </div>
      </div>
    );
  }

  if (status === 'unauthenticated') {
    redirect(`/login?callbackUrl=${encodeURIComponent(pathname)}`);
  }

  const user = session?.user as Record<string, unknown> | undefined;
  // Use server-fetched tier (authoritative) instead of JWT session value
  const tier = (queryStatus?.tier as SubscriptionTier) || (user?.subscriptionTier as SubscriptionTier) || 'FREE';
  const userType = (user?.userType as string) || 'indian_exporter';
  const isUnlimited = queryStatus?.isUnlimited || false;

  const kycBadge = tier !== 'FREE' && TIER_CONFIG[tier].badge
    ? { label: TIER_CONFIG[tier].badge, color: 'text-white bg-[#2563EB] border-0' }
    : { label: 'Free', color: 'text-[#999] bg-[#F5F5F5] border border-gray-200' };

  // Derive page title from pathname
  const pageTitle = [...freeToolLinks, ...lockedToolLinks].find(l => l.href === pathname)?.label
    || platformLinks.find(l => l.href === pathname)?.label
    || (pathname === '/tradeguide' ? 'TradeGuide AI' : 'Dashboard');

  return (
    <div className="min-h-screen bg-[#F5F7FA]">
      {/* ═══ MODALS ═══ */}
      <AnimatePresence>
        {upgradeModal && <UpgradeModal toolName={upgradeModal} onClose={() => setUpgradeModal(null)} />}
      </AnimatePresence>

      {/* ═══ MOBILE DRAWER (< lg) ═══ */}
      <AnimatePresence>
        {sidebarOpen && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/30"
              onClick={() => setSidebarOpen(false)}
            />
            <motion.aside
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="relative w-[280px] h-full bg-white flex flex-col overflow-y-auto shadow-xl border-r border-gray-200"
            >
              <div className="flex items-center justify-between px-5 h-[56px] border-b border-gray-200">
                <LogoMark />
                <button onClick={() => setSidebarOpen(false)} className="text-[#999] hover:text-[#373737] p-1.5 rounded-lg hover:bg-[#F5F5F5] transition-colors">
                  <X size={20} />
                </button>
              </div>
              <SidebarNav pathname={pathname} unreadMessages={unreadMessages} onItemClick={() => setSidebarOpen(false)} tier={tier} onLockedClick={(name) => { setSidebarOpen(false); setUpgradeModal(name); }} userType={userType} />
              <div className="p-3 border-t border-gray-200">
                <button
                  onClick={() => signOut({ callbackUrl: '/' })}
                  className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-[#999] hover:text-red-500 hover:bg-red-50 w-full transition-all"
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
        {/* ═══ DESKTOP SIDEBAR (>= lg) — White, clean ═══ */}
        <aside
          className={`hidden lg:flex flex-col bg-white border-r border-gray-200 flex-shrink-0 transition-all duration-300 ${
            sidebarCollapsed ? 'w-[72px]' : 'w-[240px]'
          }`}
        >
          <div className={`flex items-center h-[56px] border-b border-gray-200 px-4 ${sidebarCollapsed ? 'justify-center' : 'justify-between'}`}>
            {!sidebarCollapsed && <LogoMark />}
            {sidebarCollapsed && <LogoIcon />}
            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="text-[#999] hover:text-[#373737] p-1 rounded-lg hover:bg-[#F5F5F5] transition-colors"
              title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              <ChevronLeft size={16} className={`transition-transform duration-300 ${sidebarCollapsed ? 'rotate-180' : ''}`} />
            </button>
          </div>

          <SidebarNav pathname={pathname} unreadMessages={unreadMessages} collapsed={sidebarCollapsed} tier={tier} onLockedClick={(name) => setUpgradeModal(name)} userType={userType} />

          <div className="p-3 border-t border-gray-200">
            <button
              onClick={() => signOut({ callbackUrl: '/' })}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-[#999] hover:text-red-500 hover:bg-red-50 w-full transition-all ${sidebarCollapsed ? 'justify-center px-1.5' : ''}`}
              title={sidebarCollapsed ? 'Sign Out' : undefined}
            >
              <LogOut size={18} />
              {!sidebarCollapsed && <span>Sign Out</span>}
            </button>
          </div>
        </aside>

        {/* ═══ CONTENT AREA ═══ */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {/* Top header — White, clean, h-[56px] */}
          <header className="sticky top-0 z-20 h-[56px] bg-white border-b border-gray-200 flex items-center justify-between px-4 md:px-6 flex-shrink-0">
            <div className="flex items-center gap-3">
              <button
                className="lg:hidden text-[#999] hover:text-[#373737] p-2.5 rounded-lg hover:bg-[#F5F5F5] transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open navigation"
              >
                <Menu size={22} />
              </button>
              <h1 className="font-semibold text-[16px] text-[#373737] hidden sm:block truncate">
                {pageTitle}
              </h1>
            </div>

            <div className="flex items-center gap-3">
              {/* Query counter for free users */}
              {queryStatus && !isUnlimited && (
                <div className="hidden md:flex items-center gap-2 text-[11px] text-[#999] bg-[#F5F5F5] border border-gray-200 rounded-lg px-2.5 py-1.5">
                  <span title="Tool queries remaining">
                    <Search size={11} className="inline mr-0.5" />
                    {queryStatus.toolQueries.remaining ?? 0}/{queryStatus.toolQueries.limit ?? 10}
                  </span>
                  <span className="text-gray-300">|</span>
                  <span title="Bot conversations remaining">
                    <MessageCircle size={11} className="inline mr-0.5" />
                    {queryStatus.botQueries.remaining ?? 0}/{queryStatus.botQueries.limit ?? 10}
                  </span>
                  {queryStatus.daysUntilReset != null && (
                    <>
                      <span className="text-gray-300">|</span>
                      <span className="text-[#999]">{queryStatus.daysUntilReset}d</span>
                    </>
                  )}
                </div>
              )}
              {queryStatus && isUnlimited && (
                <span className="hidden md:inline-flex text-[11px] text-[#2563EB] bg-[#2563EB]/10 border border-[#2563EB]/20 rounded-lg px-2.5 py-1.5 font-medium">
                  Unlimited
                </span>
              )}

              <CurrencySelector />

              {/* Notifications bell */}
              <button className="relative text-[#999] hover:text-[#373737] p-2 rounded-lg hover:bg-[#F5F5F5] transition-colors">
                <Bell size={18} />
                {unreadMessages > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
                )}
              </button>

              <span className={`text-xs px-2.5 py-1 rounded-full font-medium hidden sm:inline-flex ${kycBadge.color}`}>
                {kycBadge.label}
              </span>

              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 text-[#999] hover:text-[#373737] transition-colors p-1 rounded-lg hover:bg-[#F5F5F5]"
                >
                  <div className="w-8 h-8 rounded-full bg-[#2563EB] flex items-center justify-center text-sm font-semibold text-white">
                    {(user?.name as string)?.[0]?.toUpperCase() || 'U'}
                  </div>
                  <span className="hidden md:block text-sm font-medium text-[#373737]">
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
                        className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-lg border border-gray-200 py-2 z-20"
                      >
                        <div className="px-4 py-2.5 border-b border-gray-200">
                          <p className="text-[#373737] text-sm font-medium">{user?.name as string}</p>
                          <p className="text-[#999] text-xs mt-0.5">{user?.email as string}</p>
                        </div>
                        <Link href="/profile" className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#666] hover:text-[#2563EB] hover:bg-[#F5F5F5] transition-colors" onClick={() => setUserMenuOpen(false)}>
                          <UserCircle size={16} /> Profile
                        </Link>
                        <Link href="/settings" className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#666] hover:text-[#2563EB] hover:bg-[#F5F5F5] transition-colors" onClick={() => setUserMenuOpen(false)}>
                          <Settings size={16} /> Settings
                        </Link>
                        {tier === 'FREE' && (
                          <Link href="/pricing" className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#2563EB] hover:bg-[#2563EB]/5 transition-colors" onClick={() => setUserMenuOpen(false)}>
                            <Zap size={16} /> Upgrade Plan
                          </Link>
                        )}
                        <div className="my-1 border-t border-gray-200" />
                        <button onClick={() => signOut({ callbackUrl: '/' })} className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 w-full transition-colors">
                          <LogOut size={16} /> Sign Out
                        </button>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </header>

          {/* Page content — scrollable, light gray bg */}
          <main className="flex-1 overflow-y-auto bg-[#F5F7FA] p-6">
            {/* Welcome banner for free users */}
            <AnimatePresence>
              {showWelcome && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10, height: 0 }}
                  className="mb-4 bg-[#EFF6FF] border border-[#2563EB]/20 rounded-xl p-4 flex items-start gap-3"
                >
                  <Star size={20} className="text-[#2563EB] flex-shrink-0 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <p className="text-[#373737] text-sm font-semibold">Welcome to TradeAI India!</p>
                    <p className="text-[#666] text-xs mt-1">
                      You have <strong className="text-[#373737]">10 free queries</strong> across tools + <strong className="text-[#373737]">10 TradeGuide conversations</strong> every 15 days.
                      Upgrade anytime for unlimited access.
                    </p>
                  </div>
                  <button onClick={dismissWelcome} className="text-[#999] hover:text-[#2563EB] p-1 flex-shrink-0">
                    <X size={16} />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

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
