import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { sendMessage, getConversations, getConversationMessages, getUnreadCount, getUserById } from '@/lib/db';
import { rateLimit, rateLimitHeaders, RATE_LIMITS } from '@/lib/rate-limit';

// GET /api/messages — get conversations or messages with a specific partner
export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = (session.user as Record<string, unknown>).id as string;
    const { searchParams } = new URL(req.url);
    const partnerId = searchParams.get('partnerId');

    if (partnerId) {
      // Get conversation with specific partner
      const messages = getConversationMessages(userId, partnerId);
      return NextResponse.json({ messages });
    }

    // Get all conversations
    const conversations = getConversations(userId);
    const unreadCount = getUnreadCount(userId);
    return NextResponse.json({ conversations, unreadCount });
  } catch (error) {
    console.error('Messages GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch messages' }, { status: 500 });
  }
}

// POST /api/messages — send a new message
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = (session.user as Record<string, unknown>).id as string;
    const body = await req.json();
    const { receiverId, content, subject, listingId } = body;

    if (!receiverId || !content) {
      return NextResponse.json({ error: 'Receiver and content are required' }, { status: 400 });
    }

    if (receiverId === userId) {
      return NextResponse.json({ error: 'Cannot send message to yourself' }, { status: 400 });
    }

    // Validate receiver exists
    const receiver = getUserById(receiverId);
    if (!receiver) {
      return NextResponse.json({ error: 'Recipient not found' }, { status: 404 });
    }

    // Rate limit messages per sender
    const rl = rateLimit(`messages:${userId}`, { windowMs: 60 * 1000, max: 10 });
    if (!rl.success) {
      return NextResponse.json(
        { error: 'Too many messages. Please wait before sending more.' },
        { status: 429, headers: rateLimitHeaders(rl) }
      );
    }

    // Sanitize content length
    if (content.length > 5000) {
      return NextResponse.json({ error: 'Message too long (max 5000 characters)' }, { status: 400 });
    }

    const messageId = sendMessage(userId, receiverId, content, subject, listingId);

    return NextResponse.json({ success: true, messageId });
  } catch (error) {
    console.error('Messages POST error:', error);
    return NextResponse.json({ error: 'Failed to send message' }, { status: 500 });
  }
}
