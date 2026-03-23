import { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { getUserByEmail, getUserById, verifyPassword } from './db';
import { isAdmin } from './access-control';

// ─── NextAuth Configuration ───
// This handles login, JWT tokens, and session management.
// CRITICAL for Render.com: NEXTAUTH_URL must be set to your production URL
// in Render's environment variables (e.g., https://tradeai-india.onrender.com)

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        // ── Admin fast-path: check directly against env vars (no DB needed) ──
        // This works even if the DB is wiped on Render redeploy.
        const adminEmail = process.env.ADMIN_EMAIL;
        const adminPassword = process.env.ADMIN_PASSWORD;
        if (
          adminEmail && adminPassword &&
          credentials.email.toLowerCase() === adminEmail.toLowerCase() &&
          credentials.password === adminPassword
        ) {
          return {
            id: 'admin-master',
            name: process.env.ADMIN_NAME || 'Admin',
            email: adminEmail,
            company: process.env.ADMIN_COMPANY || 'TradeAI India',
            role: 'ADMIN',
            userType: 'indian_exporter',
            kycStatus: 'ELITE',
            subscriptionTier: 'ENTERPRISE',
            queriesUsed: 0,
            queryLimit: 999999,
          };
        }

        // ── Regular users: DB lookup ──
        const user = getUserByEmail(credentials.email);
        if (!user) return null;

        const isValid = verifyPassword(credentials.password, user.password as string);
        if (!isValid) return null;

        return {
          id: user.id as string,
          name: user.name as string,
          email: user.email as string,
          company: user.company as string,
          role: user.role as string,
          userType: (user.user_type as string) || 'indian_exporter',
          kycStatus: user.kyc_status as string,
          subscriptionTier: user.subscription_tier as string,
          queriesUsed: (user.queries_used as number) || 0,
          queryLimit: (user.query_limit as number) || 10,
        };
      },
    }),
  ],
  session: {
    strategy: 'jwt',
    maxAge: 7 * 24 * 60 * 60, // 7 days — reduced from 30 for security
  },
  pages: {
    signIn: '/login',
  },
  // ─── Cookie config for Render.com HTTPS ───
  // NextAuth auto-detects HTTPS from NEXTAUTH_URL and sets secure cookies.
  // If you face issues, explicitly set useSecureCookies here:
  useSecureCookies: process.env.NEXTAUTH_URL?.startsWith('https://'),
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        // Fresh login — store all user data in the JWT
        token.id = user.id;
        token.email = user.email;
        const u = user as unknown as Record<string, unknown>;
        token.company = u.company;
        token.role = u.role;
        token.userType = u.userType || 'indian_exporter';
        token.kycStatus = u.kycStatus;
        token.subscriptionTier = u.subscriptionTier;
        token.queriesUsed = u.queriesUsed;
        token.queryLimit = u.queryLimit;
        // Admin override — always ENTERPRISE tier
        if (isAdmin(user.email)) {
          token.subscriptionTier = 'ENTERPRISE';
          token.queryLimit = 999999;
        }
      } else if (token.id) {
        // Admin session refresh — always grant full access, no DB needed
        if (token.id === 'admin-master' || isAdmin(token.email as string)) {
          token.subscriptionTier = 'ENTERPRISE';
          token.queryLimit = 999999;
          token.queriesUsed = 0;
          return token;
        }
        // Existing session — re-verify user from DB (handles DB restarts on Render)
        const dbUser = getUserById(token.id as string);
        if (dbUser) {
          token.company = dbUser.company;
          token.role = dbUser.role;
          token.userType = dbUser.user_type || 'indian_exporter';
          token.kycStatus = dbUser.kyc_status;
          token.subscriptionTier = dbUser.subscription_tier;
          token.queriesUsed = dbUser.queries_used;
          token.queryLimit = dbUser.query_limit;
          // Admin override
          if (isAdmin(token.email as string)) {
            token.subscriptionTier = 'ENTERPRISE';
            token.queryLimit = 999999;
          }
        } else if (token.email) {
          // User ID changed (DB was wiped on redeploy) — find by email
          const emailUser = getUserByEmail(token.email as string);
          if (emailUser) {
            token.id = emailUser.id;
            token.company = emailUser.company;
            token.role = emailUser.role;
            token.userType = emailUser.user_type || 'indian_exporter';
            token.kycStatus = emailUser.kyc_status;
            token.subscriptionTier = emailUser.subscription_tier;
            token.queriesUsed = emailUser.queries_used;
            token.queryLimit = emailUser.query_limit;
          }
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        const u = session.user as Record<string, unknown>;
        u.id = token.id;
        u.company = token.company;
        u.role = token.role;
        u.userType = token.userType || 'indian_exporter';
        u.kycStatus = token.kycStatus;
        u.subscriptionTier = token.subscriptionTier;
        u.queriesUsed = token.queriesUsed;
        u.queryLimit = token.queryLimit;
      }
      return session;
    },
  },
};
