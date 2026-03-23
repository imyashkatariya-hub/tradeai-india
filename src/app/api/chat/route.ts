import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { TOOL_PROMPTS } from '@/lib/anthropic';
import { saveChatMessage, getChatHistory, incrementQueryCount, getUserQueryCount } from '@/lib/db';
import { getDemoChatResponse } from '@/lib/demo-responses';
import Anthropic from '@anthropic-ai/sdk';

// Check if AI service is available
async function isAIAvailable(): Promise<boolean> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey || apiKey === 'your-anthropic-api-key-here') return false;

  try {
    const anthropic = new Anthropic({ apiKey });
    await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 5,
      messages: [{ role: 'user', content: 'hi' }],
    });
    return true;
  } catch {
    return false;
  }
}

// Cache AI availability for 5 minutes to avoid repeated checks
let aiAvailableCache: { available: boolean; checkedAt: number } | null = null;

async function checkAIAvailable(): Promise<boolean> {
  const now = Date.now();
  if (aiAvailableCache && (now - aiAvailableCache.checkedAt) < 5 * 60 * 1000) {
    return aiAvailableCache.available;
  }
  const available = await isAIAvailable();
  aiAvailableCache = { available, checkedAt: now };
  return available;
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
    const aiReady = apiKey && apiKey !== 'your-anthropic-api-key-here' && await checkAIAvailable();

    // If AI is not available, use demo mode
    if (!aiReady) {
      const demoResponse = getDemoChatResponse(message);
      const encoder = new TextEncoder();

      // Simulate streaming by sending chunks
      const words = demoResponse.split(' ');
      const readable = new ReadableStream({
        async start(controller) {
          // Send in small chunks to simulate streaming
          for (let i = 0; i < words.length; i += 3) {
            const chunk = words.slice(i, i + 3).join(' ') + ' ';
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ text: chunk, demoMode: true })}\n\n`));
            // Small delay for streaming effect
            await new Promise(resolve => setTimeout(resolve, 15));
          }

          try { saveChatMessage(userId, 'assistant', demoResponse); } catch { /* ignore */ }
          if (!isAdminUser) { try { incrementQueryCount(userId); } catch { /* ignore */ } }

          controller.enqueue(encoder.encode('data: [DONE]\n\n'));
          controller.close();
        },
      });

      return new Response(readable, {
        headers: {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          Connection: 'keep-alive',
        },
      });
    }

    // AI is available — use real streaming
    let history: { role: string; content: string }[] = [];
    try { history = getChatHistory(userId, 20) as { role: string; content: string }[]; } catch { /* ignore */ }
    const messages = history.map(m => ({
      role: m.role as 'user' | 'assistant',
      content: m.content,
    }));

    const anthropic = new Anthropic({ apiKey });

    let stream;
    try {
      stream = anthropic.messages.stream({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 4096,
        system: TOOL_PROMPTS['tradeguide'],
        messages,
      });
    } catch (initError) {
      // Fallback to demo if stream init fails
      console.warn('AI stream init failed, using demo:', initError);
      aiAvailableCache = { available: false, checkedAt: Date.now() };
      const demoResponse = getDemoChatResponse(message);
      try { saveChatMessage(userId, 'assistant', demoResponse); } catch { /* ignore */ }
      if (!isAdminUser) { try { incrementQueryCount(userId); } catch { /* ignore */ } }

      const encoder = new TextEncoder();
      const readable = new ReadableStream({
        start(controller) {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ text: demoResponse, demoMode: true })}\n\n`));
          controller.enqueue(encoder.encode('data: [DONE]\n\n'));
          controller.close();
        },
      });

      return new Response(readable, {
        headers: { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' },
      });
    }

    const encoder = new TextEncoder();
    let fullResponse = '';

    const readable = new ReadableStream({
      async start(controller) {
        try {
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
          console.error('Chat stream error:', streamError);
          // Fallback to demo on stream error
          aiAvailableCache = { available: false, checkedAt: Date.now() };
          const demoResponse = getDemoChatResponse(message);

          if (!fullResponse) {
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ text: demoResponse, demoMode: true })}\n\n`));
          } else {
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ text: '\n\n---\n*AI disconnected. Showing demo response.*\n\n' + demoResponse, demoMode: true })}\n\n`));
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
    console.error('Chat error:', error);
    return new Response(JSON.stringify({ error: 'Something went wrong. Please try again.' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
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
