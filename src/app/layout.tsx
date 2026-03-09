import type { Metadata } from "next";
import "./globals.css";
import SessionProvider from "@/components/SessionProvider";
import { CurrencyProvider } from "@/components/CurrencyProvider";
import { Toaster } from "react-hot-toast";

export const metadata: Metadata = {
  title: "TradeAI India — India's Smartest AI Import/Export Platform",
  description: "India's first complete AI platform for import/export — 10 powerful tools for HS codes, customs duty, document checking, buyer finding and more. In Hindi & English.",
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
          href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Inter:ital,opsz,wght@0,14..32,300..700;1,14..32,300..700&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased" suppressHydrationWarning>
        <SessionProvider>
          <CurrencyProvider>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: '#162a45',
                color: '#f0f4ff',
                border: '1px solid rgba(255,255,255,0.1)',
              },
            }}
          />
          </CurrencyProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
