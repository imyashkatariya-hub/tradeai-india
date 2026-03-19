import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getUserByGstin } from '@/lib/db';

const GST_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

const VALID_STATE_CODES = [
  '01','02','03','04','05','06','07','08','09','10','11','12','13','14','15','16','17','18','19','20',
  '21','22','23','24','25','26','27','28','29','30','31','32','33','34','35','36','37','38',
];

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { gstin, pan } = await req.json();

    if (!gstin || typeof gstin !== 'string') {
      return NextResponse.json({ valid: false, error: 'GST number is required' }, { status: 400 });
    }

    const gst = gstin.trim().toUpperCase();

    // Format validation
    if (!GST_REGEX.test(gst)) {
      return NextResponse.json({ valid: false, error: 'Invalid GST format. Expected: 22AAAAA0000A1Z5' });
    }

    // State code validation
    const stateCode = gst.substring(0, 2);
    if (!VALID_STATE_CODES.includes(stateCode)) {
      return NextResponse.json({ valid: false, error: `Invalid state code: ${stateCode}` });
    }

    // PAN cross-check (characters 3-12 of GST should match PAN)
    if (pan) {
      const panFromGst = gst.substring(2, 12);
      if (pan.trim().toUpperCase() !== panFromGst) {
        return NextResponse.json({ valid: false, error: 'PAN does not match GST records. Characters 3-12 of GST should match your PAN.' });
      }
    }

    // Duplicate check — query DB for this GST number
    const userId = (session.user as Record<string, unknown>).id as string;
    const existing = getUserByGstin(gst);
    if (existing && existing.id !== userId) {
      return NextResponse.json({ valid: false, error: 'This GST number is already registered with another account.' });
    }

    return NextResponse.json({
      valid: true,
      stateCode,
      message: 'Valid GST number',
    });
  } catch (error) {
    console.error('GST verification error:', error);
    return NextResponse.json({ valid: false, error: 'Verification failed' }, { status: 500 });
  }
}
