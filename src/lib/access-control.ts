// ─── TradeAI India — Subscription Tier & Access Control ───
// This file controls WHO can use WHICH tools and HOW MANY queries they get.
// Tiers: FREE (10 queries/mo) → STARTER (unlimited, 10 basic tools) → PRO (all 15+) → ENTERPRISE (admin)

// ── Tool IDs match the folder names in /src/app/(dashboard)/tools/ ──
export const BASIC_TOOLS = [
  'hs-code',
  'duty-calculator',
  'document-checker',
  'landed-cost',
  'buyer-finder',
  'sanctions-checker',
  'freight-predictor',
  'packaging-compliance',
  'trade-intelligence',
  'trade-finance',
  'document-generator',
  'customs-assistant',
  'fta-finder',
] as const;

export const PRO_TOOLS = [
  'trade-intelligence-pro',
  'smart-doc-processor',
  'icegate-dgft',
  'compliance-dashboard',
  'supply-chain',
] as const;

export const ALL_TOOLS = [...BASIC_TOOLS, ...PRO_TOOLS] as const;

// Tool display names for UI
export const TOOL_NAMES: Record<string, string> = {
  'hs-code': 'HS Code Classifier',
  'duty-calculator': 'Customs Duty Calculator',
  'document-checker': 'Document Checker',
  'landed-cost': 'Landed Cost Calculator',
  'buyer-finder': 'Buyer/Supplier Finder',
  'sanctions-checker': 'Sanctions Checker',
  'freight-predictor': 'Freight Predictor',
  'packaging-compliance': 'Packaging Compliance',
  'trade-intelligence': 'Trade Intelligence',
  'trade-finance': 'Trade Finance',
  'trade-intelligence-pro': 'Trade Intel Pro',
  'smart-doc-processor': 'Smart Doc Processor',
  'icegate-dgft': 'ICEGATE & DGFT Hub',
  'compliance-dashboard': 'Compliance Dashboard',
  'supply-chain': 'Supply Chain Optimizer',
  'document-generator': 'Trade Document Generator',
  'customs-assistant': 'Customs Declaration Assistant',
  'fta-finder': 'FTA / PTA Benefit Finder',
};

// ── Subscription tiers & their permissions ──
export type SubscriptionTier = 'FREE' | 'STARTER' | 'PRO' | 'ENTERPRISE';

interface TierConfig {
  label: string;
  queryLimit: number;         // per month (999999 = unlimited)
  allowedTools: readonly string[];
  price: string;
}

export const TIER_CONFIG: Record<SubscriptionTier, TierConfig> = {
  FREE: {
    label: 'Free',
    queryLimit: 10,
    allowedTools: BASIC_TOOLS,
    price: '₹0/forever',
  },
  STARTER: {
    label: 'Starter',
    queryLimit: 999999, // unlimited
    allowedTools: BASIC_TOOLS,
    price: '₹999/month',
  },
  PRO: {
    label: 'Pro',
    queryLimit: 999999,
    allowedTools: ALL_TOOLS,
    price: '₹2,999/month',
  },
  ENTERPRISE: {
    label: 'Enterprise',
    queryLimit: 999999,
    allowedTools: ALL_TOOLS,
    price: 'Custom',
  },
};

// ── Master admin email — ALWAYS gets full access, no limits ──
export const ADMIN_EMAIL = 'admin@tradeai.in';

// ── Access check functions ──
export function isAdmin(email?: string | null): boolean {
  return email?.toLowerCase() === ADMIN_EMAIL;
}

export function canAccessTool(tier: SubscriptionTier, toolId: string, email?: string | null): boolean {
  // Admin bypasses everything
  if (isAdmin(email)) return true;

  const config = TIER_CONFIG[tier];
  if (!config) return false;

  return config.allowedTools.includes(toolId);
}

export function hasQueriesRemaining(tier: SubscriptionTier, queriesUsed: number, email?: string | null): boolean {
  if (isAdmin(email)) return true;
  const config = TIER_CONFIG[tier];
  return queriesUsed < config.queryLimit;
}

export function getUpgradeMessage(tier: SubscriptionTier, toolId: string): string {
  const toolName = TOOL_NAMES[toolId] || toolId;
  const isPro = (PRO_TOOLS as readonly string[]).includes(toolId);

  if (tier === 'FREE') {
    if (isPro) {
      return `${toolName} requires a Pro plan (₹2,999/mo). Upgrade to unlock all 15 expert tools.`;
    }
    return `You've reached your free limit. Upgrade to Starter (₹999/mo) for unlimited queries.`;
  }

  if (tier === 'STARTER' && isPro) {
    return `${toolName} is a Pro tool. Upgrade to Pro (₹2,999/mo) to unlock expert tools.`;
  }

  return 'Upgrade your plan to access this tool.';
}
