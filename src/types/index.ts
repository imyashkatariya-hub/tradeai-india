export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  role: 'EXPORTER' | 'IMPORTER' | 'BOTH' | 'CHA';
  gstin?: string;
  iecCode?: string;
  kycStatus: 'NONE' | 'BASIC' | 'BUSINESS' | 'PREMIUM' | 'ELITE';
  subscriptionTier: 'FREE' | 'STARTER' | 'PRO' | 'ENTERPRISE';
  queriesUsed: number;
  queryLimit: number;
  createdAt: string;
}

export interface ToolResult {
  success: boolean;
  data: Record<string, unknown>;
  confidence?: number;
  source?: string;
  timestamp: string;
  disclaimer: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  toolSuggestion?: string;
}

export interface MarketplaceListing {
  id: string;
  userId: string;
  userName: string;
  company: string;
  type: 'BUY' | 'SELL';
  product: string;
  hsCode?: string;
  quantity: string;
  price: string;
  currency: string;
  country: string;
  description: string;
  kycStatus: string;
  status: 'ACTIVE' | 'CLOSED';
  createdAt: string;
}

export type ToolName =
  | 'hs-code'
  | 'duty-calculator'
  | 'document-checker'
  | 'landed-cost'
  | 'buyer-finder'
  | 'freight-predictor'
  | 'packaging-compliance'
  | 'sanctions-checker'
  | 'trade-intelligence'
  | 'trade-finance'
  | 'trade-intelligence-pro'
  | 'smart-doc-processor'
  | 'icegate-dgft'
  | 'compliance-dashboard'
  | 'supply-chain'
  | 'market-opportunity';
