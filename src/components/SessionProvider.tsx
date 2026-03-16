'use client';

import { SessionProvider as NextAuthSessionProvider } from 'next-auth/react';

// ─── SessionProvider ───
// Wraps the app so useSession() works everywhere.
// refetchInterval=300 means the session re-checks every 5 minutes.
// This prevents stale sessions on Render.com (where the server may restart).

export default function SessionProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextAuthSessionProvider refetchInterval={5 * 60} refetchOnWindowFocus={true}>
      {children}
    </NextAuthSessionProvider>
  );
}
