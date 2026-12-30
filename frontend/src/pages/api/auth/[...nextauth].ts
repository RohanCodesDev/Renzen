import NextAuth, { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { prisma } from '@/lib/prisma';
import { isValidEmail, normalizeEmail, verifyPassword } from '@/lib/auth';

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'Account Sign In',
      credentials: {
        email: { label: 'Email', type: 'email', placeholder: 'you@example.com' },
        password: { label: 'Password', type: 'password' },
        loginType: { label: 'Login Type', type: 'text' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const email = normalizeEmail(credentials.email);
        if (!isValidEmail(email)) {
          return null;
        }

        const adminEmail = normalizeEmail(process.env.ADMIN_EMAIL || 'admin@renzen.com');
        const adminPassword = process.env.ADMIN_PASSWORD || 'renzen123';

        if (email === adminEmail && credentials.password === adminPassword) {
          return {
            id: 'admin-1',
            name: 'Renzen Admin',
            email: adminEmail,
            role: 'admin',
          };
        }

        // Reject customer accounts when attempting admin-only portal login
        if (credentials.loginType === 'admin') {
          return null;
        }

        try {
          const customer = await prisma.customer.findUnique({
            where: { email },
            select: {
              id: true,
              name: true,
              email: true,
              passwordHash: true,
              role: true,
            },
          });

          if (!customer || !customer.passwordHash) {
            return null;
          }

          const isMatch = verifyPassword(credentials.password, customer.passwordHash);
          if (!isMatch) {
            return null;
          }

          return {
            id: customer.id,
            name: customer.name,
            email: customer.email,
            role: customer.role || 'customer',
          };
        } catch (err) {
          console.error('Auth authorize error:', err);
          return null;
        }
      },
    }),
  ],
  session: {
    strategy: 'jwt',
  },
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id;
        token.role = user.role || 'customer';
        token.name = user.name;
      }
      if (trigger === 'update' && session?.name) {
        token.name = session.name;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id || '';
        session.user.role = token.role || 'customer';
        if (token.name) {
          session.user.name = token.name;
        }
      }
      return session;
    },
  },
  pages: {
    signIn: '/signin',
  },
  secret: process.env.NEXTAUTH_SECRET || 'fallback-secret-for-development',
};

export default NextAuth(authOptions);
