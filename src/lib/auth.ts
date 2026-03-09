import { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { getUserByEmail, verifyPassword } from './db';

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
  session: { strategy: 'jwt' },
  pages: {
    signIn: '/login',
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        const u = user as unknown as Record<string, unknown>;
        token.company = u.company;
        token.role = u.role;
        token.kycStatus = u.kycStatus;
        token.subscriptionTier = u.subscriptionTier;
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
