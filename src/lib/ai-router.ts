import Anthropic from '@anthropic-ai/sdk';
import OpenAI from 'openai';

// ── Types ──
export type QueryCategory = 'LIVE_DATA' | 'HS_CODE' | 'DOCUMENT' | 'REASONING';

export interface ModelResult {
  answer: string;
  sources?: string[];
  model: string;
  type: string;
}

export interface VerificationResult {
  score: number | null;
  issues: string[];
  verified: boolean;
  suggestion: string;
}

export interface ProcessedQueryResult {
  answer: string;
  sources: string[];
  model: string;
  category: QueryCategory;
  confidence: number | null;
  verified: boolean;
  issues: string[];
  responseTimeMs: number;
}

// ── Clients ──
function getAnthropicClient(): Anthropic {
  return new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY || '' });
}

function getPerplexityClient(): OpenAI | null {
  const key = process.env.PERPLEXITY_API_KEY;
  if (!key) return null;
  return new OpenAI({ apiKey: key, baseURL: 'https://api.perplexity.ai' });
}

// ── 1. Classify Query with Claude Haiku ──
export async function classifyQuery(query: string): Promise<QueryCategory> {
  try {
    const anthropic = getAnthropicClient();
    const response = await anthropic.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 50,
      system: `You are a query classifier for an Indian import/export trade platform. Classify the user's query into exactly one of these categories:

LIVE_DATA — queries needing current/live information: today's duty rates, latest DGFT notifications, current shipping prices, recent policy changes, live market data
HS_CODE — queries about HS code classification, finding the right tariff code for a product
DOCUMENT — queries about analyzing, checking, or generating trade documents (invoices, bills of lading, certificates of origin, shipping bills)
REASONING — general trade advice, FTA benefits calculation, compliance guidance, landed cost estimation, how-to questions

Respond with ONLY the category name, nothing else.`,
      messages: [{ role: 'user', content: query }],
    });

    const text = response.content.find(b => b.type === 'text')?.text?.trim().toUpperCase() || '';
    const validCategories: QueryCategory[] = ['LIVE_DATA', 'HS_CODE', 'DOCUMENT', 'REASONING'];
    if (validCategories.includes(text as QueryCategory)) {
      return text as QueryCategory;
    }
    // Default to REASONING if classification unclear
    return 'REASONING';
  } catch (error) {
    console.error('[ai-router] classifyQuery failed:', error);
    return 'REASONING'; // Safe fallback
  }
}

// ── 2. Perplexity Search (for LIVE_DATA) ──
export async function perplexitySearch(query: string): Promise<ModelResult> {
  const client = getPerplexityClient();
  if (!client) {
    throw new Error('Perplexity API key not configured');
  }

  const response = await client.chat.completions.create({
    model: 'sonar-pro',
    messages: [
      {
        role: 'system',
        content: `You are an expert on Indian international trade, customs, and EXIM policy. When answering:
- Always cite official sources: CBIC (Central Board of Indirect Taxes & Customs), DGFT (Directorate General of Foreign Trade), RBI, or WCO
- Include specific HS codes (8-digit ITC-HS) when relevant
- Include current duty rates with BCD + IGST + SWS breakdown
- Mention any recent DGFT notifications or circulars by number
- All monetary values in INR (₹) with USD equivalent
- Be specific to Indian import/export rules and regulations
- If data is from a specific date, mention it`,
      },
      { role: 'user', content: query },
    ],
  });

  const answer = response.choices?.[0]?.message?.content || 'No response from Perplexity.';
  // Perplexity returns citations in the response object
  const citations = (response as unknown as Record<string, unknown>).citations as string[] | undefined;

  return {
    answer,
    sources: citations || [],
    model: 'perplexity-sonar-pro',
    type: 'live_data',
  };
}

// ── 3. Claude Sonnet (for REASONING) ──
export async function claudeSonnet(query: string, ragContext?: string): Promise<ModelResult> {
  const anthropic = getAnthropicClient();
  let systemPrompt = `You are a senior Indian trade compliance expert with 20+ years of experience in EXIM policy, customs procedures, and international trade regulations specific to India.

Your expertise covers:
- Indian Customs Act 1962 and all amendments
- DGFT Foreign Trade Policy 2023
- GST/IGST on imports and exports
- Free Trade Agreements (FTAs) India is party to
- FEMA regulations for trade payments
- SEZ/EOU/EPCG/Advance Authorization schemes

Always:
- Mention specific HS codes (8-digit ITC-HS classification)
- Include duty rate breakdowns: BCD + IGST + SWS + any anti-dumping/safeguard duties
- Reference DGFT notifications by number where applicable
- Provide practical, actionable advice
- Values in both ₹ and USD
- Flag any compliance risks or penalties`;

  if (ragContext) {
    systemPrompt += `\n\nREFERENCE DATA (use this as primary source):\n${ragContext}`;
  }

  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-5-20241022',
    max_tokens: 4096,
    system: systemPrompt,
    messages: [{ role: 'user', content: query }],
  });

  const answer = response.content.find(b => b.type === 'text')?.text || 'No response generated.';
  return {
    answer,
    model: 'claude-sonnet-4-5',
    type: 'reasoning',
  };
}

// ── 4. Claude Opus (for DOCUMENT analysis) ──
export async function claudeOpus(query: string): Promise<ModelResult> {
  const anthropic = getAnthropicClient();
  const response = await anthropic.messages.create({
    model: 'claude-opus-4-20250514',
    max_tokens: 4096,
    system: `You are an expert Indian trade document analyst specializing in customs documentation and compliance.

Your capabilities:
- Analyze invoices, packing lists, bills of lading, certificates of origin
- Validate documents against Indian Customs requirements (ICES, ICEGATE)
- Check for common errors: HS code mismatches, valuation discrepancies, missing fields
- Verify compliance with DGFT and CBIC documentation requirements
- Flag any irregularities that could cause customs delays or penalties

When analyzing documents:
- Extract ALL key fields (consignor, consignee, HS codes, values, quantities, terms)
- Flag any errors or missing mandatory fields
- Check consistency across document fields
- Validate against Indian customs requirements
- Provide a compliance score and specific recommendations`,
    messages: [{ role: 'user', content: query }],
  });

  const answer = response.content.find(b => b.type === 'text')?.text || 'No response generated.';
  return {
    answer,
    model: 'claude-opus-4',
    type: 'document',
  };
}

// ── 5. Verify with Gemini ──
export async function verifyWithGemini(query: string, answer: string): Promise<VerificationResult> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return { score: null, issues: [], verified: false, suggestion: 'Gemini API key not configured' };
  }

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `You are a trade compliance verification system. Verify the following answer about Indian import/export trade for accuracy.

USER QUERY: "${query}"

ANSWER TO VERIFY:
${answer}

Check for:
1. Accuracy of HS codes mentioned (must be valid 8-digit ITC-HS codes)
2. Accuracy of duty rates (BCD, IGST, SWS percentages)
3. Correctness of DGFT/CBIC regulation references
4. Any hallucinated facts, dates, or notification numbers
5. Outdated information (trade policy changes frequently)

Respond in this exact JSON format only:
{"score": <0-100>, "issues": ["issue 1", "issue 2"], "verified": <true/false>, "suggestion": "brief suggestion if any"}

If the answer appears factually correct with no major issues, score should be 80+.
If minor issues exist, score 60-79.
If major factual errors, score below 60.`,
                },
              ],
            },
          ],
        }),
        signal: AbortSignal.timeout(15000),
      }
    );

    if (!response.ok) {
      console.error('[ai-router] Gemini API error:', response.status);
      return { score: null, issues: [], verified: false, suggestion: 'Gemini verification unavailable' };
    }

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';

    // Extract JSON from response (Gemini might wrap it in markdown code blocks)
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return { score: null, issues: [], verified: false, suggestion: 'Could not parse Gemini response' };
    }

    const parsed = JSON.parse(jsonMatch[0]);
    return {
      score: typeof parsed.score === 'number' ? parsed.score : null,
      issues: Array.isArray(parsed.issues) ? parsed.issues : [],
      verified: parsed.verified === true,
      suggestion: typeof parsed.suggestion === 'string' ? parsed.suggestion : '',
    };
  } catch (error) {
    console.error('[ai-router] Gemini verification failed:', error);
    return { score: null, issues: [], verified: false, suggestion: 'Verification timed out or failed' };
  }
}

// ── 6. Route and Answer ──
export async function routeAndAnswer(
  query: string,
  category: QueryCategory,
  ragContext?: string
): Promise<ModelResult> {
  switch (category) {
    case 'LIVE_DATA':
      try {
        return await perplexitySearch(query);
      } catch (error) {
        console.warn('[ai-router] Perplexity failed, falling back to Claude Sonnet:', error);
        // Fallback to Claude Sonnet if Perplexity fails
        const result = await claudeSonnet(query, ragContext);
        result.type = 'live_data_fallback';
        return result;
      }

    case 'HS_CODE':
      // Use Claude Sonnet with RAG context for HS code queries
      return await claudeSonnet(query, ragContext);

    case 'DOCUMENT':
      return await claudeOpus(query);

    case 'REASONING':
    default:
      return await claudeSonnet(query, ragContext);
  }
}

// ── 7. Full Pipeline: Classify → Route → Verify ──
export async function processQuery(
  query: string,
  userId: string,
  ragContext?: string
): Promise<ProcessedQueryResult> {
  const startTime = Date.now();

  // Step 1: Classify
  const category = await classifyQuery(query);
  console.log(`[ai-router] User ${userId} | Category: ${category} | Query: "${query.slice(0, 80)}..."`);

  // Step 2: Route to correct model
  const modelResult = await routeAndAnswer(query, category, ragContext);
  console.log(`[ai-router] Model: ${modelResult.model} | Type: ${modelResult.type}`);

  // Step 3: Verify with Gemini (non-blocking — don't fail if verification fails)
  const verification = await verifyWithGemini(query, modelResult.answer);
  console.log(`[ai-router] Verification: score=${verification.score}, verified=${verification.verified}`);

  const responseTimeMs = Date.now() - startTime;

  return {
    answer: modelResult.answer,
    sources: modelResult.sources || [],
    model: modelResult.model,
    category,
    confidence: verification.score,
    verified: verification.verified,
    issues: verification.issues,
    responseTimeMs,
  };
}
