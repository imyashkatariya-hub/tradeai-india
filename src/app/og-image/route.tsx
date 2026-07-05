import { ImageResponse } from 'next/og';

export const runtime = 'nodejs';
// Default social-share (Open Graph / Twitter) image, generated at build/run
// so there's a real 1200x630 branded card — no missing asset.
export const contentType = 'image/png';

export async function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '80px',
          background: 'linear-gradient(135deg, #0D0D0D 0%, #14213D 100%)',
          color: '#FFFFFF',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', fontSize: 34, fontWeight: 700 }}>
          <span>Trade</span>
          <span style={{ color: '#FFC107' }}>AI</span>
          <span style={{ marginLeft: 12, fontSize: 26, color: '#9CA3AF', fontWeight: 500 }}>India</span>
        </div>
        <div style={{ marginTop: 28, fontSize: 62, fontWeight: 800, lineHeight: 1.1, maxWidth: 900 }}>
          AI-Powered Import &amp; Export Platform for India
        </div>
        <div style={{ marginTop: 24, fontSize: 30, color: '#D1D5DB', maxWidth: 900 }}>
          HS codes · Customs duty · Landed cost · Export incentives · Verified buyers
        </div>
        <div style={{ marginTop: 40, fontSize: 24, color: '#FFC107' }}>
          Grounded in official UN Comtrade, CBIC &amp; DGFT data
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      headers: { 'Cache-Control': 'public, max-age=86400, s-maxage=604800, immutable' },
    },
  );
}
