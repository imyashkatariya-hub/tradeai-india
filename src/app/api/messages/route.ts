import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { sendMessage, getConversations, getConversationMessages, getUnreadCount } from '@/lib/db';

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

    const messageId = sendMessage(userId, receiverId, content, subject, listingId);

    return NextResponse.json({ success: true, messageId });
  } catch (error) {
    console.error('Messages POST error:', error);
    return NextResponse.json({ error: 'Failed to send message' }, { status: 500 });
  }
}
