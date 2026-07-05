// ─── TradeAI India — Subscription Tier & Access Control ───
// Freemium model: 8 free tools (query-limited) + locked PRO tools
// Tiers: FREE (10/15d) → STARTER (unlimited basic) → PRO (all tools) → ENTERPRISE (admin)

// ── FREE TOOLS — Available to all users, query-limited for free tier ──
export const FREE_TOOLS = [
  'hs-code',
  'duty-calculator',
  'document-checker',
  'landed-cost',
  'sanctions-checker',
  'freight-predictor',
  'packaging-compliance',
  'trade-intelligence',
  'market-opportunity',
] as const;

// ── LOCKED/PRO TOOLS — Require subscription ──
export const LOCKED_TOOLS = [
  'buyer-finder',
  'compliance',            // consolidated workspace: customs-assistant + compliance-dashboard + smart-doc-processor + icegate-dgft
  'trade-finance',
  'document-generator',
  'customs-assistant',
  'fta-finder',
  'trade-intelligence-pro',
  'smart-doc-processor',
  'icegate-dgft',
  'compliance-dashboard',
  'supply-chain',
  'shipment-search',
] as const;

// Legacy aliases
export const BASIC_TOOLS = [...FREE_TOOLS, 'buyer-finder', 'trade-finance', 'document-generator', 'customs-assistant', 'fta-finder'] as const;
export const PRO_TOOLS = ['trade-intelligence-pro', 'smart-doc-processor', 'icegate-dgft', 'compliance-dashboard', 'supply-chain', 'shipment-search'] as const;
export const ALL_TOOLS = [...FREE_TOOLS, ...LOCKED_TOOLS] as const;

// Tool display names for UI
export const TOOL_NAMES: Record<string, string> = {
  'hs-code': 'HS Code Classifier',
  'duty-calculator': 'Customs Duty Calculator',
  'document-checker': 'Document Checker',
  'landed-cost': 'Landed Cost Calculator',
  'buyer-finder': 'Buyer/Supplier Finder',
  'compliance': 'Compliance Workspace',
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
  'market-opportunity': 'Market Opportunity Finder',
  'shipment-search': 'Shipment Search',
};

// ── Subscription tiers & their permissions ──
export type SubscriptionTier = 'FREE' | 'STARTER' | 'PRO' | 'ENTERPRISE';

interface TierConfig {
  label: string;
  queryLimit: number;         // per 15 days for FREE, unlimited for paid (999999)
  botLimit: number;           // TradeGuide conversations per 15 days
  allowedTools: readonly string[];
  price: string;
  badge: string;
}

export const TIER_CONFIG: Record<SubscriptionTier, TierConfig> = {
  FREE: {
    label: 'Free',
    queryLimit: 10,
    botLimit: 10,
    allowedTools: FREE_TOOLS,
    price: '₹0/forever',
    badge: '',
  },
  STARTER: {
    label: 'Starter',
    queryLimit: 999999,
    botLimit: 50,
    allowedTools: [...FREE_TOOLS, 'buyer-finder', 'compliance', 'trade-finance', 'document-generator', 'customs-assistant', 'fta-finder'],
    price: '₹999/month',
    badge: 'Starter',
  },
  PRO: {
    label: 'Pro',
    queryLimit: 999999,
    botLimit: 999999,
    allowedTools: ALL_TOOLS,
    price: '₹2,999/month',
    badge: 'Pro',
  },
  ENTERPRISE: {
    label: 'Enterprise',
    queryLimit: 999999,
    botLimit: 999999,
    allowedTools: ALL_TOOLS,
    price: 'Custom',
    badge: 'Enterprise',
  },
};

// ── Master admin email — ALWAYS gets full access, no limits ──
// Read from environment variable; no hardcoded fallback
export const ADMIN_EMAIL = process.env.ADMIN_EMAIL || '';

// ── Access check functions ──
export function isAdmin(email?: string | null): boolean {
  if (!ADMIN_EMAIL) return false; // No admin configured
  return email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();
}

export function isFreeTool(toolId: string): boolean {
  return (FREE_TOOLS as readonly string[]).includes(toolId);
}

export function isLockedTool(toolId: string): boolean {
  return (LOCKED_TOOLS as readonly string[]).includes(toolId);
}

export function canAccessTool(tier: SubscriptionTier, toolId: string, email?: string | null): boolean {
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

  if (tier === 'FREE') {
    if (isLockedTool(toolId)) {
      return `${toolName} is a Pro feature. Upgrade to unlock all premium tools.`;
    }
    return `You've reached your free limit. Upgrade to Starter (₹999/mo) for unlimited queries.`;
  }

  if (tier === 'STARTER' && (PRO_TOOLS as readonly string[]).includes(toolId)) {
    return `${toolName} is a Pro tool. Upgrade to Pro (₹2,999/mo) to unlock expert tools.`;
  }

  return 'Upgrade your plan to access this tool.';
}
