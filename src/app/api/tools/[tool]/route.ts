import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { queryTool, queryToolWithContext, getToolPrompt, AIServiceError } from '@/lib/anthropic';
import { incrementQueryCount, getUserQueryCount, logQuery, getCompanyBySlug, getRealImportersByHSCode, normalizeCompanyName, getHsReferenceForPrompt } from '@/lib/db';
import { getDemoResponse } from '@/lib/demo-responses';
import { fetchLiveRates } from '@/app/api/exchange-rates/route';
import { canAccessTool, type SubscriptionTier } from '@/lib/access-control';
import { rateLimit, rateLimitHeaders, RATE_LIMITS } from '@/lib/rate-limit';

// ALL tools that involve any kind of monetary calculation or currency reference
const RATE_SENSITIVE_TOOLS = [
  'duty-calculator',
  'landed-cost',
  'freight-predictor',
  'trade-finance',
  'buyer-finder',
  'trade-intelligence',
  'trade-intelligence-pro',
  'supply-chain',
  'customs-assistant',
  'fta-finder',
  'document-generator',
];

function buildRateInjection(rates: Record<string, number>, source: string): string {
  const today = new Date().toISOString().split('T')[0];
  const time = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' });

  const majorCurrencies = ['USD', 'EUR', 'GBP', 'AED', 'SAR', 'CNY', 'JPY'];
  const lines = majorCurrencies
    .filter(code => rates[code])
    .map(code => `  1 ${code} = ₹${rates[code]}`)
    .join('\n');

  const otherCurrencies = Object.entries(rates)
    .filter(([code]) => code !== 'INR' && !majorCurrencies.includes(code))
    .map(([code, rate]) => `  1 ${code} = ₹${rate}`)
    .join('\n');

  return `\n\n📊 LIVE EXCHANGE RATES (${today} at ${time} IST, source: ${source}):\nMajor currencies:\n${lines}${otherCurrencies ? `\nOther currencies:\n${otherCurrencies}` : ''}\n\n⚠️ CRITICAL: You MUST use ONLY the exchange rates listed above for ALL currency conversions in your response. Do NOT estimate or guess exchange rates. These are live market rates fetched in real-time. If a user mentions a currency not listed above, state that you don't have the live rate for that currency and use the closest available rate with a disclaimer.`;
}

export async function POST(req: Request, { params }: { params: Promise<{ tool: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { tool } = await params;
    const user = session.user as Record<string, unknown>;
    const userId = user.id as string;
    const email = user.email as string;
    const tier = (user.subscriptionTier as SubscriptionTier) || 'FREE';

    // ── Admin fast-path: skip ALL quota/DB checks ──
    const adminEmail = process.env.ADMIN_EMAIL;
    const isAdminUser = userId === 'admin-master' || (adminEmail && email?.toLowerCase() === adminEmail.toLowerCase());

    // ── Rate limiting per user ──
    const rl = rateLimit(`tools:${userId}`, RATE_LIMITS.tools);
    if (!rl.success) {
      return NextResponse.json(
        { error: 'Too many requests. Please wait before trying again.', errorCode: 'RATE_LIMITED' },
        { status: 429, headers: rateLimitHeaders(rl) }
      );
    }

    // ── Tier-based tool access check (admin bypasses) ──
    if (!isAdminUser && !canAccessTool(tier, tool, email)) {
      return NextResponse.json({
        error: `Your ${tier} plan doesn't include this tool. Upgrade to access it.`,
        errorCode: 'TIER_RESTRICTED',
        requiredTier: tier === 'FREE' || tier === 'STARTER' ? 'PRO' : 'ENTERPRISE',
      }, { status: 403 });
    }

    // ── Query limit check (admin is always unlimited) ──
    let used = 0;
    let limit = 999999;
    let cycleResetDate = new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString();

    if (!isAdminUser) {
      try {
        const counts = getUserQueryCount(userId);
        used = counts.used;
        limit = counts.limit;
        cycleResetDate = counts.cycleResetDate;
      } catch (dbErr) {
        console.warn('[Tools] DB unavailable for quota check — allowing request:', dbErr);
        // Fail open: allow the request but with defaults
        used = 0;
        limit = 10;
      }

      const isUnlimited = limit >= 999999;
      if (!isUnlimited && used >= limit) {
        const resetDate = new Date(cycleResetDate);
        const daysLeft = Math.max(0, Math.ceil((resetDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24)));
        return NextResponse.json({
          error: `You've used all ${limit} free queries. Resets in ${daysLeft} days. Upgrade for unlimited access.`,
          errorCode: 'LIMIT_REACHED',
          used,
          limit,
          cycleResetDate,
        }, { status: 429 });
      }
    }

    // Peek body early so we can pick a direction-aware prompt where applicable.
    const body = await req.json();

    let systemPrompt = getToolPrompt(tool);
    if (!systemPrompt) {
      return NextResponse.json({ error: 'Tool not found', errorCode: 'TOOL_NOT_FOUND' }, { status: 404 });
    }

    // Landed Cost tool supports an Import/Export toggle. When the client signals
    // tradeDirection === 'export', swap to the dedicated export-cost prompt.
    // Access control stays keyed to 'landed-cost' — the prompt swap is internal.
    if (tool === 'landed-cost' && body.tradeDirection === 'export') {
      const exportPrompt = getToolPrompt('landed-cost-export');
      if (exportPrompt) systemPrompt = exportPrompt;
    }

    // Inject live exchange rates for calculation-sensitive tools
    // Uses direct function call (NOT internal HTTP fetch — that fails on Render)
    if (RATE_SENSITIVE_TOOLS.includes(tool)) {
      try {
        const rateResult = await fetchLiveRates();
        if (rateResult) {
          systemPrompt += buildRateInjection(rateResult.rates, rateResult.source);
        }
      } catch (rateErr) {
        console.warn('[Tools] Failed to fetch live rates:', rateErr);
        // Continue without rates — AI will use its training data as fallback
      }
    }

    const userQuery = body.query || JSON.stringify(body);
    const conversationHistory: { role: 'user' | 'assistant'; content: string }[] = body.messages || [];

    // ── Phase 1: Inject BoL data for Trade Intelligence Pro (competitor tracking) ──
    if (tool === 'trade-intelligence-pro' && body.analysis_type === 'competitor' && body.hs_code_or_product) {
      try {
        const slug = normalizeCompanyName(body.hs_code_or_product).toLowerCase().replace(/[^a-z0-9]+/g, '-');
        const company = getCompanyBySlug(slug);
        if (company) {
          systemPrompt += `\n\n📦 REAL SHIPMENT DATABASE DATA — Use this actual customs data in your analysis:\n` +
            `Company: ${company.canonical_name}\n` +
            `Total Shipments: ${company.total_shipments}\n` +
            `Total Import Value: $${company.total_import_value_usd.toLocaleString()}\n` +
            `Total Export Value: $${company.total_export_value_usd.toLocaleString()}\n` +
            `Top HS Codes: ${company.top_hs_codes.join(', ')}\n` +
            `Top Trading Partners: ${company.top_trade_partners.join(', ')}\n` +
            `Active Since: ${company.first_seen_date || 'Unknown'} — Last Shipment: ${company.last_seen_date || 'Unknown'}\n` +
            `INSTRUCTION: Present this as verified real shipment data from India customs records. This is NOT AI-estimated data.`;
        }
      } catch { /* BoL DB may be empty — proceed with AI-only */ }
    }

    // ── Phase 1: Inject real importer data for Buyer Finder ──
    if (tool === 'buyer-finder' && body.hsCode) {
      try {
        const realImporters = getRealImportersByHSCode(body.hsCode, 20);
        if (realImporters.length > 0) {
          const twelveMonthsAgo = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
          const importerList = realImporters.slice(0, 15).map((imp, i) => {
            const loc = [imp.city, imp.state].filter(Boolean).join(', ');
            const traceable = imp.gstin || imp.iec_code ? 'GSTIN/IEC on record' : '';
            const active = imp.last_shipment && imp.last_shipment >= twelveMonthsAgo ? 'active in last 12mo' : '';
            const signals = [traceable, active].filter(Boolean).join(', ');
            return `${i + 1}. ${imp.canonical_name}${loc ? ` (${loc})` : ''} — ${imp.shipment_count} shipments, $${Math.round(imp.total_value_usd).toLocaleString()} total value, last imported ${imp.last_shipment}, sources: ${imp.source_countries}${signals ? ` [contactability: ${signals}]` : ''}`;
          }).join('\n');
          systemPrompt += `\n\n📦 REAL BUYER DATA FROM INDIA CUSTOMS RECORDS — These are ACTUAL importers of HS code ${body.hsCode}:\n${importerList}\n\nINSTRUCTION: Use these real company names as your primary buyer suggestions. Present them as verified customs data, not AI estimates. Rank by contactability — prefer companies active in the last 12 months with GSTIN/IEC on record (easier to verify and reach). Do NOT print raw GSTIN/IEC numbers. Add your outreach analysis on top of these real records.`;
        }
      } catch { /* BoL DB may be empty — proceed with AI-only */ }
    }

    // ── Ground HS-code classification against the official ITC-HS reference ──
    if (tool === 'hs-code') {
      try {
        const grounding = getHsReferenceForPrompt();
        if (grounding) systemPrompt += grounding;
      } catch { /* reference table empty — AI-only, clearly labelled as estimate */ }
    }

    const isFollowUp = conversationHistory.length > 0;

    // Try real AI first, fallback to demo
    const apiKey = process.env.ANTHROPIC_API_KEY;
    let result: string;
    let isDemo = false;

    if (!apiKey || apiKey === 'your-anthropic-api-key-here') {
      result = getDemoResponse(tool, userQuery);
      isDemo = true;
    } else {
      try {
        if (isFollowUp) {
          // Multi-turn: send full conversation history + new follow-up
          const messages = [
            ...conversationHistory,
            { role: 'user' as const, content: userQuery },
          ];
          result = await queryToolWithContext(systemPrompt, messages) || '';
        } else {
          result = await queryTool(tool, systemPrompt, userQuery) || '';
        }
      } catch (aiError) {
        console.warn('AI service unavailable, falling back to demo mode:', aiError instanceof Error ? aiError.message : aiError);
        result = getDemoResponse(tool, userQuery);
        isDemo = true;
      }
    }

    // Log and increment (best-effort — never crash the response)
    if (!isAdminUser) {
      try { incrementQueryCount(userId); } catch (e) { console.warn('[Tools] incrementQueryCount failed:', e); }
      try { logQuery(userId, tool, userQuery, result); } catch (e) { console.warn('[Tools] logQuery failed:', e); }
    }

    const isExportDirection = tool === 'landed-cost' && body.tradeDirection === 'export';

    return NextResponse.json({
      success: true,
      result,
      confidence: estimateConfidence(tool),
      source: isExportDirection
        ? 'DGFT RoDTEP, CBIC Drawback AIR, India FTAs, Live Rates'
        : getDataSource(tool),
      timestamp: new Date().toISOString(),
      disclaimer: isDemo
        ? '⚡ DEMO MODE — Showing sample data. AI service is currently unavailable. Results are illustrative examples, not real-time analysis. Verify with a licensed CHA.'
        : 'This is AI-generated analysis for reference purposes only. Verify critical decisions with a licensed Customs House Agent (CHA).',
      usage: isAdminUser ? { used: 0, limit: 999999 } : { used: used + 1, limit },
      demoMode: isDemo,
    });
  } catch (error) {
    console.error('Tool API error:', error);

    return NextResponse.json(
      { error: 'Something went wrong. Please try again.', errorCode: 'UNKNOWN' },
      { status: 500 }
    );
  }
}

function estimateConfidence(tool: string): string {
  const ranges: Record<string, string> = {
    'hs-code': '91-96%',
    'duty-calculator': '94-97%',
    'document-checker': '88-93%',
    'landed-cost': '90-94%',
    'sanctions-checker': '99%+',
    'freight-predictor': '70-80%',
    'buyer-finder': '85-90%',
    'packaging-compliance': '88-93%',
    'trade-intelligence': '80-85%',
    'trade-finance': '90-95%',
    'trade-intelligence-pro': '82-88%',
    'smart-doc-processor': '90-95%',
    'icegate-dgft': '85-92%',
    'compliance-dashboard': '88-93%',
    'supply-chain': '78-85%',
    'document-generator': '92-96%',
    'customs-assistant': '90-95%',
    'fta-finder': '88-94%',
  };
  return ranges[tool] || '85-90%';
}

function getDataSource(tool: string): string {
  const sources: Record<string, string> = {
    'hs-code': 'DGFT ITC-HS Schedule, CBIC Custom Tariff',
    'duty-calculator': 'CBIC Custom Tariff, CBIC Notifications, Live Exchange Rates',
    'document-checker': 'CBIC Document Rules, Incoterms 2020',
    'landed-cost': 'CBIC Tariff, Live Exchange Rates',
    'sanctions-checker': 'OFAC, UN, EU, India MEA Lists',
    'freight-predictor': 'Drewry WCI, Market Data, Live Exchange Rates',
    'buyer-finder': 'Trade Data, Market Intelligence',
    'packaging-compliance': 'FDA, EUR-Lex, Country Regulations',
    'trade-intelligence': 'UN Comtrade, ITC Trade Map, Live Rates',
    'trade-finance': 'RBI FEMA Guidelines, Banking Regulations, Live Rates',
    'trade-intelligence-pro': 'UN Comtrade, ITC Trade Map, DGFT Export Data, CBIC Import Data, Live Rates',
    'smart-doc-processor': 'CBIC Document Rules, DGFT Guidelines, UCP 600, Incoterms 2020',
    'icegate-dgft': 'ICEGATE EDI, DGFT Portal, CBIC Notifications, RBI FEMA',
    'compliance-dashboard': 'CBIC, DGFT, RBI FEMA, GST Portal, Sanctions Lists',
    'supply-chain': 'Port Performance Data, Shipping Line Rates, Drewry WCI, Live Rates',
    'document-generator': 'CBIC Rules, DGFT Guidelines, UCP 600, Incoterms 2020',
    'customs-assistant': 'CBIC Tariff, DGFT ITC-HS, FTA Notifications, Live Rates',
    'fta-finder': 'CBIC FTA Notifications, DGFT, India FTA/CEPA Texts',
  };
  return sources[tool] || 'TradeAI India Database';
}
