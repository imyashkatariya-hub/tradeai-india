import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { TOOL_PROMPTS } from '@/lib/anthropic';
import { saveChatMessage, getChatHistory, incrementQueryCount, getUserQueryCount } from '@/lib/db';
import { getDemoChatResponse } from '@/lib/demo-responses';
import Anthropic from '@anthropic-ai/sdk';

const MODEL = 'claude-opus-4-5-20251101';
const HAIKU_MODEL = 'claude-haiku-4-5-20251001';

// Route trivial pleasantries (greetings, thanks, yes/no) to cheap Haiku;
// substantive trade questions keep the capable model.
function isTrivialTurn(msg: string): boolean {
  const t = (msg || '').trim().toLowerCase();
  if (t.length > 40) return false;
  return /^(hi|hii|hello|hey|namaste|thanks|thank you|thankyou|ok|okay|great|nice|cool|got it|yes|no|bye|good morning|good evening|good afternoon)\b/.test(t);
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return new Response('Unauthorized', { status: 401 });
    }

    const userId = (session.user as Record<string, unknown>).id as string;
    const email = (session.user as Record<string, unknown>).email as string;
    const adminEmail = process.env.ADMIN_EMAIL;
    const isAdminUser = userId === 'admin-master' || (adminEmail && email?.toLowerCase() === adminEmail.toLowerCase());
    const { message } = await req.json();

    // Check bot query limits (admin is always unlimited)
    if (!isAdminUser) {
      try {
        const { botUsed, botLimit, cycleResetDate } = getUserQueryCount(userId);
        const isUnlimited = botLimit >= 999999;
        if (!isUnlimited && botUsed >= botLimit) {
          const resetDate = new Date(cycleResetDate);
          const daysLeft = Math.max(0, Math.ceil((resetDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24)));
          return new Response(JSON.stringify({
            error: `You've used all 10 free TradeGuide conversations. Resets in ${daysLeft} days. Upgrade for unlimited access.`,
            errorCode: 'BOT_LIMIT_REACHED',
            botUsed,
            botLimit,
            cycleResetDate,
          }), { status: 429, headers: { 'Content-Type': 'application/json' } });
        }
      } catch { /* DB unavailable — allow request */ }
    }

    // Save user message (best-effort)
    try { saveChatMessage(userId, 'user', message); } catch { /* ignore */ }

    const apiKey = process.env.ANTHROPIC_API_KEY;

    // No preflight check — just try Claude directly, fall back to demo if it fails
    if (!apiKey || apiKey === 'your-anthropic-api-key-here') {
      return sendDemoResponse(userId, message, isAdminUser as boolean);
    }

    // Fetch chat history for multi-turn conversation
    let history: { role: string; content: string }[] = [];
    try { history = getChatHistory(userId, 20) as { role: string; content: string }[]; } catch { /* ignore */ }

    // Build messages array — ensure proper user/assistant alternation
    const messages: { role: 'user' | 'assistant'; content: string }[] = history
      .filter(m => m.role === 'user' || m.role === 'assistant')
      .map(m => ({ role: m.role as 'user' | 'assistant', content: m.content }));

    // If last message is not from user, add current message
    if (messages.length === 0 || messages[messages.length - 1].role !== 'user') {
      messages.push({ role: 'user', content: message });
    }

    const anthropic = new Anthropic({ apiKey });
    const encoder = new TextEncoder();
    let fullResponse = '';

    const readable = new ReadableStream({
      async start(controller) {
        try {
          const stream = anthropic.messages.stream({
            model: isTrivialTurn(message) ? HAIKU_MODEL : MODEL,
            max_tokens: 4096,
            // Cache the large TradeGuide system prompt across turns (~5-min TTL).
            system: [{ type: 'text', text: TOOL_PROMPTS['tradeguide'], cache_control: { type: 'ephemeral' } }],
            messages,
          });

          for await (const event of stream) {
            if (event.type === 'content_block_delta') {
              const delta = event.delta;
              if ('text' in delta) {
                fullResponse += delta.text;
                controller.enqueue(encoder.encode(`data: ${JSON.stringify({ text: delta.text })}\n\n`));
              }
            }
          }

          if (fullResponse) {
            try { saveChatMessage(userId, 'assistant', fullResponse); } catch { /* ignore */ }
            if (!isAdminUser) { try { incrementQueryCount(userId, 'bot'); } catch { /* ignore */ } }
          }

          controller.enqueue(encoder.encode('data: [DONE]\n\n'));
          controller.close();
        } catch (streamError) {
          console.error('[Chat] Stream error:', streamError);

          // Fall back to demo on any AI error
          const demoResponse = getDemoChatResponse(message);
          if (!fullResponse) {
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ text: demoResponse, demoMode: true })}\n\n`));
          }
          try { saveChatMessage(userId, 'assistant', fullResponse || demoResponse); } catch { /* ignore */ }
          controller.enqueue(encoder.encode('data: [DONE]\n\n'));
          controller.close();
        }
      },
    });

    return new Response(readable, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
      },
    });
  } catch (error) {
    console.error('[Chat] Error:', error);
    return new Response(JSON.stringify({ error: 'Something went wrong. Please try again.' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}

function sendDemoResponse(userId: string, message: string, isAdminUser: boolean) {
  const demoResponse = getDemoChatResponse(message);
  const encoder = new TextEncoder();
  const words = demoResponse.split(' ');

  const readable = new ReadableStream({
    async start(controller) {
      for (let i = 0; i < words.length; i += 3) {
        const chunk = words.slice(i, i + 3).join(' ') + ' ';
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ text: chunk, demoMode: true })}\n\n`));
        await new Promise(resolve => setTimeout(resolve, 15));
      }
      try { saveChatMessage(userId, 'assistant', demoResponse); } catch { /* ignore */ }
      if (!isAdminUser) { try { incrementQueryCount(userId); } catch { /* ignore */ } }
      controller.enqueue(encoder.encode('data: [DONE]\n\n'));
      controller.close();
    },
  });

  return new Response(readable, {
    headers: { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' },
  });
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return new Response('Unauthorized', { status: 401 });
    }
    const userId = (session.user as Record<string, unknown>).id as string;
    try {
      const history = getChatHistory(userId);
      return new Response(JSON.stringify({ messages: history }), {
        headers: { 'Content-Type': 'application/json' },
      });
    } catch {
      return new Response(JSON.stringify({ messages: [] }), {
        headers: { 'Content-Type': 'application/json' },
      });
    }
  } catch {
    return new Response(JSON.stringify({ error: 'Failed to fetch history' }), { status: 500 });
  }
}
