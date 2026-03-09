import { NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';

export async function GET() {
  const apiKey = process.env.ANTHROPIC_API_KEY;

  // Check if API key exists
  if (!apiKey || apiKey === 'your-anthropic-api-key-here') {
    return NextResponse.json({
      status: 'demo',
      ai: 'demo_mode',
      message: 'Running in Demo Mode — sample data will be shown',
    });
  }

  // Quick test API call with minimal tokens
  try {
    const anthropic = new Anthropic({ apiKey });
    await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 5,
      messages: [{ role: 'user', content: 'hi' }],
    });

    return NextResponse.json({
      status: 'ok',
      ai: 'operational',
      message: 'AI service is working',
    });
  } catch (error) {
    const errMsg = error instanceof Error ? error.message : '';

    if (errMsg.includes('credit balance is too low')) {
      return NextResponse.json({
        status: 'demo',
        ai: 'demo_mode',
        message: 'AI credits low — running in Demo Mode with sample data',
      });
    }

    if (errMsg.includes('invalid x-api-key') || errMsg.includes('invalid api key')) {
      return NextResponse.json({
        status: 'demo',
        ai: 'demo_mode',
        message: 'API key issue — running in Demo Mode with sample data',
      });
    }

    return NextResponse.json({
      status: 'demo',
      ai: 'demo_mode',
      message: 'AI service unavailable — running in Demo Mode with sample data',
    });
  }
}
