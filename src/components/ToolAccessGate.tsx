'use client';

// ─── ToolAccessGate ───
// Wrap this around every tool page's content.
// Fetches REAL tier & usage from server (/api/user/query-status)
// instead of trusting client-side JWT session values.

import { useSession } from 'next-auth/react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Zap, Crown } from 'lucide-react';
import { canAccessTool, hasQueriesRemaining, getUpgradeMessage, TIER_CONFIG, isAdmin } from '@/lib/access-control';
import type { SubscriptionTier } from '@/lib/access-control';
import { useState, useEffect } from 'react';

interface ToolAccessGateProps {
  toolId: string;        // e.g., 'hs-code', 'duty-calculator'
  toolName: string;      // e.g., 'HS Code Classifier'
  children: React.ReactNode;
}

interface QueryStatus {
  tier: SubscriptionTier;
  isUnlimited: boolean;
  toolQueries: { used: number; remaining: number | null; limit: number | null };
  botQueries: { used: number; remaining: number | null; limit: number | null };
  daysUntilReset: number | null;
  cycleResetDate: string | null;
}

export default function ToolAccessGate({ toolId, toolName, children }: ToolAccessGateProps) {
  const { data: session } = useSession();
  const [queryStatus, setQueryStatus] = useState<QueryStatus | null>(null);
  const [loading, setLoading] = useState(true);

  // Fetch real tier & usage from server on mount
  useEffect(() => {
    let cancelled = false;
    async function fetchStatus() {
      try {
        const res = await fetch('/api/user/query-status');
        if (res.ok && !cancelled) {
          const data = await res.json();
          setQueryStatus(data);
        }
      } catch {
        // Fall through to session-based check
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    fetchStatus();
    return () => { cancelled = true; };
  }, []);

  const user = session?.user as Record<string, unknown> | undefined;
  const email = user?.email as string | undefined;

  // Use server-fetched tier (authoritative), fall back to session only while loading
  const tier: SubscriptionTier = queryStatus?.tier || (user?.subscriptionTier as SubscriptionTier) || 'FREE';
  const queriesUsed = queryStatus?.toolQueries?.used ?? (user?.queriesUsed as number) ?? 0;
  const queryLimit = queryStatus?.toolQueries?.limit ?? TIER_CONFIG[tier].queryLimit;

  // Show loading while fetching server status
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <div className="w-8 h-8 border-2 border-saffron/30 border-t-saffron rounded-full animate-spin" />
      </div>
    );
  }

  // Admin always gets through
  if (isAdmin(email)) {
    return (
      <>
        <div className="mb-4 flex items-center gap-2 text-xs">
          <span className="bg-saffron/15 text-saffron border border-saffron/25 px-2.5 py-1 rounded-full font-medium flex items-center gap-1">
            <Crown size={12} /> Admin — Unlimited Access
          </span>
        </div>
        {children}
      </>
    );
  }

  // Check tool access using server-verified tier
  const hasAccess = canAccessTool(tier, toolId, email);
  const hasQueries = queryStatus?.isUnlimited || hasQueriesRemaining(tier, queriesUsed, email);

  if (!hasAccess || !hasQueries) {
    const message = !hasAccess
      ? getUpgradeMessage(tier, toolId)
      : `You've used ${queriesUsed}/${queryLimit} queries this cycle. Upgrade for unlimited access.`;

    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="max-w-md text-center p-8 bg-white rounded-2xl border border-border-light shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-saffron/10 border border-saffron/20 flex items-center justify-center mx-auto mb-6">
            <Image src="/icons/3d/gate-locked.png" alt="Locked" width={48} height={48} className="object-contain" />
          </div>
          <h2 className="font-heading text-2xl font-bold text-text-primary mb-3">
            {!hasAccess ? 'Upgrade Required' : 'Query Limit Reached'}
          </h2>
          <p className="text-text-secondary text-sm mb-6 leading-relaxed">{message}</p>

          <div className="space-y-3">
            <Link
              href="/pricing"
              className="flex items-center justify-center gap-2 bg-gradient-to-br from-saffron to-saffron-light text-white px-6 py-3 rounded-xl font-semibold shadow-lg shadow-saffron/25 hover:shadow-xl transition-all w-full"
            >
              <Zap size={18} /> Upgrade Now <ArrowRight size={16} />
            </Link>
            <Link
              href="/dashboard"
              className="flex items-center justify-center gap-2 text-text-secondary text-sm hover:text-teal transition-colors"
            >
              ← Back to Dashboard
            </Link>
          </div>

          {/* Current plan info */}
          <div className="mt-6 pt-4 border-t border-border-light">
            <p className="text-text-secondary text-xs">
              Current plan: <span className="text-text-primary font-medium">{TIER_CONFIG[tier].label}</span>
              {' · '}Queries used: <span className="text-text-primary font-medium">{queriesUsed}/{queryLimit}</span>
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
            : 'bg-gray-50 text-text-secondary border border-border-light'
        }`}>
          {TIER_CONFIG[tier].label} Plan
        </span>
        {tier === 'FREE' && (
          <span className="text-text-secondary">
            {queriesUsed}/{queryLimit} queries used
            {' · '}
            <Link href="/pricing" className="text-saffron hover:underline">Upgrade</Link>
          </span>
        )}
      </div>
      {children}
    </>
  );
}
