import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { iec } = await req.json();

    if (!iec || typeof iec !== 'string') {
      return NextResponse.json({ valid: false, error: 'IEC number is required' }, { status: 400 });
    }

    const iecCode = iec.trim();

    // Must be exactly 10 digits
    if (!/^\d{10}$/.test(iecCode)) {
      return NextResponse.json({ valid: false, error: 'IEC must be exactly 10 digits' });
    }

    // Cannot be all zeros or all same digit
    if (/^(\d)\1{9}$/.test(iecCode)) {
      return NextResponse.json({ valid: false, error: 'Invalid IEC number — cannot be all same digits' });
    }

    return NextResponse.json({
      valid: true,
      message: 'Valid IEC format',
    });
  } catch (error) {
    console.error('IEC verification error:', error);
    return NextResponse.json({ valid: false, error: 'Verification failed' }, { status: 500 });
  }
}
