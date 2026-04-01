import type { Metadata } from "next";
import "./globals.css";
import SessionProvider from "@/components/SessionProvider";
import { CurrencyProvider } from "@/components/CurrencyProvider";
import { Toaster } from "react-hot-toast";
import ErrorBoundary from "@/components/ErrorBoundary";

export const metadata: Metadata = {
  title: {
    default: "TradeAI India — AI-Powered Import/Export Platform for Indian Traders",
    template: "%s | TradeAI India",
  },
  description: "India's only AI trade platform powered by UN Comtrade official data. Real export-import intelligence — 10 AI tools for HS codes, customs duty, document checking, buyer finding and more. Trusted by 8,000+ traders.",
  keywords: [
    'HS code classifier India', 'customs duty calculator', 'import export AI',
    'trade compliance India', 'DGFT tools', 'IEC registration',
    'landed cost calculator', 'freight predictor', 'export documentation',
    'sanctions screening India', 'buyer finder', 'trade finance',
    'IGST calculator', 'BCD calculator', 'Indian trade platform',
    'UN Comtrade India', 'verified trade data India', 'official export import data',
    'UN trade statistics', 'market opportunity finder',
  ],
  metadataBase: new URL('https://tradeai-india.onrender.com'),
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    siteName: 'TradeAI India',
    title: "TradeAI India — AI-Powered Import/Export Platform",
    description: "10 AI tools for Indian traders: HS codes, duty calculation, document checking, buyer finding & more. Free to start.",
    images: [{ url: '/og-default.png', width: 1200, height: 630, alt: 'TradeAI India Platform' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: "TradeAI India — AI Import/Export Platform",
    description: "10 AI tools for Indian traders. HS codes, duty calculation, compliance & more.",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:ital,wght@0,400;0,500;0,600;0,700;0,800;1,400;1,500&family=Space+Grotesk:wght@400;500;600;700&family=Inter:ital,opsz,wght@0,14..32,300..700;1,14..32,300..700&family=JetBrains+Mono:wght@400;500&family=Sora:wght@400;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased" suppressHydrationWarning>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'Organization',
              name: 'TradeAI India',
              url: 'https://tradeai-india.onrender.com',
              description: "India's only AI trade platform powered by UN Comtrade official data. Real export-import intelligence for Indian traders.",
              foundingDate: '2024',
              address: { '@type': 'PostalAddress', addressLocality: 'Mumbai', addressRegion: 'Maharashtra', addressCountry: 'IN' },
              contactPoint: { '@type': 'ContactPoint', email: 'hello@tradeai.in', contactType: 'customer service' },
              sameAs: ['https://comtradeapi.un.org'],
            }),
          }}
        />
        <SessionProvider>
          <CurrencyProvider>
          <ErrorBoundary>
          {children}
          </ErrorBoundary>
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: '#ffffff',
                color: '#1E293B',
                border: '1px solid #E2E8F0',
                boxShadow: '0 4px 24px rgba(0,0,0,0.08), 0 1px 4px rgba(0,0,0,0.04)',
                borderRadius: '12px',
                fontSize: '14px',
              },
              success: { iconTheme: { primary: '#1ABC9C', secondary: '#ffffff' } },
              error: { iconTheme: { primary: '#EF4444', secondary: '#ffffff' } },
            }}
          />
          </CurrencyProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
