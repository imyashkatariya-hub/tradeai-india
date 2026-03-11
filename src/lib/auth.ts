import { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { getUserByEmail, getUserById, verifyPassword } from './db';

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
          kycStatus: user.kyc_status as string,
          subscriptionTier: user.subscription_tier as string,
        };
      },
    }),
  ],
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days — sessions last a month
  },
  pages: {
    signIn: '/login',
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        // Fresh login — store user data
        token.id = user.id;
        token.email = user.email;
        const u = user as unknown as Record<string, unknown>;
        token.company = u.company;
        token.role = u.role;
        token.kycStatus = u.kycStatus;
        token.subscriptionTier = u.subscriptionTier;
      } else if (token.id) {
        // Existing session — re-verify user from DB to handle DB restarts
        // This ensures sessions auto-heal after Render redeploys
        const dbUser = getUserById(token.id as string);
        if (dbUser) {
          // User still exists in DB — refresh data
          token.company = dbUser.company;
          token.role = dbUser.role;
          token.kycStatus = dbUser.kyc_status;
          token.subscriptionTier = dbUser.subscription_tier;
        } else if (token.email) {
          // User ID changed (DB was wiped) — try to find by email
          const emailUser = getUserByEmail(token.email as string);
          if (emailUser) {
            token.id = emailUser.id;
            token.company = emailUser.company;
            token.role = emailUser.role;
            token.kycStatus = emailUser.kyc_status;
            token.subscriptionTier = emailUser.subscription_tier;
          }
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as Record<string, unknown>).id = token.id;
        (session.user as Record<string, unknown>).company = token.company;
        (session.user as Record<string, unknown>).role = token.role;
        (session.user as Record<string, unknown>).kycStatus = token.kycStatus;
        (session.user as Record<string, unknown>).subscriptionTier = token.subscriptionTier;
      }
      return session;
    },
  },
};
