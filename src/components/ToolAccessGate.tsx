'use client';

// ─── ToolAccessGate ───
// Wrap this around every tool page's content.
// It checks: Is the user logged in? Do they have the right tier?
// If not → shows an upgrade prompt instead of the tool.

import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { Lock, ArrowRight, Zap, Crown } from 'lucide-react';
import { canAccessTool, hasQueriesRemaining, getUpgradeMessage, TIER_CONFIG, isAdmin } from '@/lib/access-control';
import type { SubscriptionTier } from '@/lib/access-control';

interface ToolAccessGateProps {
  toolId: string;        // e.g., 'hs-code', 'duty-calculator'
  toolName: string;      // e.g., 'HS Code Classifier'
  children: React.ReactNode;
}

export default function ToolAccessGate({ toolId, toolName, children }: ToolAccessGateProps) {
  const { data: session } = useSession();
  const user = session?.user as Record<string, unknown> | undefined;

  const email = user?.email as string | undefined;
  const tier = (user?.subscriptionTier as SubscriptionTier) || 'FREE';
  const queriesUsed = (user?.queriesUsed as number) || 0;

  // Admin always gets through
  if (isAdmin(email)) {
    return (
      <>
        {/* Admin badge */}
        <div className="mb-4 flex items-center gap-2 text-xs">
          <span className="bg-saffron/15 text-saffron border border-saffron/25 px-2.5 py-1 rounded-full font-medium flex items-center gap-1">
            <Crown size={12} /> Admin — Unlimited Access
          </span>
        </div>
        {children}
      </>
    );
  }

  // Check tool access
  const hasAccess = canAccessTool(tier, toolId, email);
  const hasQueries = hasQueriesRemaining(tier, queriesUsed, email);

  if (!hasAccess || !hasQueries) {
    const message = !hasAccess
      ? getUpgradeMessage(tier, toolId)
      : `You've used ${queriesUsed}/${TIER_CONFIG[tier].queryLimit} queries this month. Upgrade for unlimited access.`;

    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="max-w-md text-center p-8 bg-navy-light/80 rounded-2xl border border-white/10">
          <div className="w-16 h-16 rounded-2xl bg-saffron/10 border border-saffron/20 flex items-center justify-center mx-auto mb-6">
            <Lock size={28} className="text-saffron" />
          </div>
          <h2 className="font-heading text-2xl font-bold text-white-off mb-3">
            {!hasAccess ? 'Upgrade Required' : 'Query Limit Reached'}
          </h2>
          <p className="text-gray-text text-sm mb-6 leading-relaxed">{message}</p>

          <div className="space-y-3">
            <Link
              href="/pricing"
              className="flex items-center justify-center gap-2 bg-gradient-to-br from-saffron to-saffron-light text-white px-6 py-3 rounded-xl font-semibold shadow-lg shadow-saffron/25 hover:shadow-xl transition-all w-full"
            >
              <Zap size={18} /> Upgrade Now <ArrowRight size={16} />
            </Link>
            <Link
              href="/dashboard"
              className="flex items-center justify-center gap-2 text-gray-text text-sm hover:text-white-off transition-colors"
            >
              ← Back to Dashboard
            </Link>
          </div>

          {/* Current plan info */}
          <div className="mt-6 pt-4 border-t border-white/8">
            <p className="text-gray-text text-xs">
              Current plan: <span className="text-white-off font-medium">{TIER_CONFIG[tier].label}</span>
              {' · '}Queries used: <span className="text-white-off font-medium">{queriesUsed}/{TIER_CONFIG[tier].queryLimit}</span>
            </p>
          </div>
        </div>
      </div>
    );
  }

  // User has access — show the tool with a usage badge
  return (
    <>
      {/* Usage indicator */}
      <div className="mb-4 flex items-center gap-2 text-xs flex-wrap">
        <span className={`px-2.5 py-1 rounded-full font-medium flex items-center gap-1 ${
          tier === 'PRO' || tier === 'ENTERPRISE'
            ? 'bg-saffron/15 text-saffron border border-saffron/25'
            : tier === 'STARTER'
            ? 'bg-blue-brand/15 text-blue-light border border-blue-brand/25'
            : 'bg-white/5 text-gray-text border border-white/10'
        }`}>
          {TIER_CONFIG[tier].label} Plan
        </span>
        {tier === 'FREE' && (
          <span className="text-gray-text">
            {queriesUsed}/{TIER_CONFIG[tier].queryLimit} queries used
            {' · '}
            <Link href="/pricing" className="text-saffron hover:underline">Upgrade</Link>
          </span>
        )}
      </div>
      {children}
    </>
  );
}
