// ─── TradeAI India — Application Constants ───

// ── Query & Usage Limits ──
export const MAX_QUERY_LIMIT = 999999;
export const FREE_QUERY_LIMIT = 10;
export const SESSION_REFETCH_INTERVAL = 300; // 5 min in seconds
export const AI_MAX_TOKENS = 4096;
export const CHAT_HISTORY_LIMIT = 50;
export const DEBOUNCE_DELAY_MS = 500;

// ── KYC Status Levels ──
export const KYC_STATUS = {
  NONE: 'NONE',
  BASIC: 'BASIC',
  BUSINESS: 'BUSINESS',
  PREMIUM: 'PREMIUM',
  ELITE: 'ELITE',
} as const;

export type KycStatus = (typeof KYC_STATUS)[keyof typeof KYC_STATUS];

// ── Subscription Tiers ──
export const SUBSCRIPTION_TIERS = {
  FREE: 'FREE',
  STARTER: 'STARTER',
  PRO: 'PRO',
  ENTERPRISE: 'ENTERPRISE',
} as const;

export type SubscriptionTierName = (typeof SUBSCRIPTION_TIERS)[keyof typeof SUBSCRIPTION_TIERS];

export const TIER_CONFIG = {
  FREE: { name: 'Free', price: '₹0/forever', queryLimit: FREE_QUERY_LIMIT },
  STARTER: { name: 'Starter', price: '₹999/month', queryLimit: MAX_QUERY_LIMIT },
  PRO: { name: 'Pro', price: '₹2,999/month', queryLimit: MAX_QUERY_LIMIT },
  ENTERPRISE: { name: 'Enterprise', price: 'Custom', queryLimit: MAX_QUERY_LIMIT },
} as const;

// ── Valid User Roles ──
export const USER_ROLES = ['EXPORTER', 'IMPORTER', 'CHA', 'FREIGHT_FORWARDER', 'MANUFACTURER'] as const;
export type UserRole = (typeof USER_ROLES)[number];
