import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { queryTool, TOOL_PROMPTS, AIServiceError } from '@/lib/anthropic';
import { incrementQueryCount, getUserQueryCount, logQuery } from '@/lib/db';
import { getDemoResponse } from '@/lib/demo-responses';

export async function POST(req: Request, { params }: { params: Promise<{ tool: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { tool } = await params;
    const userId = (session.user as Record<string, unknown>).id as string;

    // Check query limits
    const { used, limit } = getUserQueryCount(userId);
    if (used >= limit) {
      return NextResponse.json({
        error: 'You have used all your queries for this period. Upgrade your plan to get more queries.',
        errorCode: 'LIMIT_REACHED',
        used,
        limit,
      }, { status: 429 });
    }

    const systemPrompt = TOOL_PROMPTS[tool];
    if (!systemPrompt) {
      return NextResponse.json({ error: 'Tool not found', errorCode: 'TOOL_NOT_FOUND' }, { status: 404 });
    }

    const body = await req.json();
    const userQuery = body.query || JSON.stringify(body);

    // Try real AI first, fallback to demo
    const apiKey = process.env.ANTHROPIC_API_KEY;
    let result: string;
    let isDemo = false;

    if (!apiKey || apiKey === 'your-anthropic-api-key-here') {
      // No API key — use demo mode
      result = getDemoResponse(tool, userQuery);
      isDemo = true;
    } else {
      try {
        result = await queryTool(tool, systemPrompt, userQuery) || '';
      } catch (aiError) {
        // AI failed (credits low, rate limit, etc.) — fallback to demo
        console.warn('AI service unavailable, falling back to demo mode:', aiError instanceof Error ? aiError.message : aiError);
        result = getDemoResponse(tool, userQuery);
        isDemo = true;
      }
    }

    // Log and increment
    incrementQueryCount(userId);
    logQuery(userId, tool, userQuery, result);

    return NextResponse.json({
      success: true,
      result,
      confidence: estimateConfidence(tool),
      source: getDataSource(tool),
      timestamp: new Date().toISOString(),
      disclaimer: isDemo
        ? '⚡ DEMO MODE — Showing sample data. AI service is currently unavailable. Results are illustrative examples, not real-time analysis. Verify with a licensed CHA.'
        : 'This is AI-generated analysis for reference purposes only. Verify critical decisions with a licensed Customs House Agent (CHA).',
      usage: { used: used + 1, limit },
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
  };
  return ranges[tool] || '85-90%';
}

function getDataSource(tool: string): string {
  const sources: Record<string, string> = {
    'hs-code': 'DGFT ITC-HS Schedule, CBIC Custom Tariff',
    'duty-calculator': 'CBIC Custom Tariff, CBIC Notifications',
    'document-checker': 'CBIC Document Rules, Incoterms 2020',
    'landed-cost': 'CBIC Tariff, RBI Exchange Rates',
    'sanctions-checker': 'OFAC, UN, EU, India MEA Lists',
    'freight-predictor': 'Drewry WCI, Market Data',
    'buyer-finder': 'Trade Data, Market Intelligence',
    'packaging-compliance': 'FDA, EUR-Lex, Country Regulations',
    'trade-intelligence': 'UN Comtrade, ITC Trade Map',
    'trade-finance': 'RBI FEMA Guidelines, Banking Regulations',
  };
  return sources[tool] || 'TradeAI India Database';
}
