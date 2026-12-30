import NextAuth, { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { getBackendUrl, getInternalHeaders } from '@/lib/backend';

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

        try {
          const response = await fetch(`${getBackendUrl()}/api/auth/login`, {
            method: 'POST',
            headers: getInternalHeaders(),
            body: JSON.stringify({
              email: credentials.email,
              password: credentials.password,
              loginType: credentials.loginType,
            }),
            signal: AbortSignal.timeout(12_000),
          });

          if (!response.ok) {
            return null;
          }

          const data = (await response.json()) as {
            user?: {
              id: string;
              name: string;
              email: string;
              role?: string;
            };
          };

          if (!data.user) {
            return null;
          }

          return {
            id: data.user.id,
            name: data.user.name,
            email: data.user.email,
            role: data.user.role || 'customer',
          };
        } catch (err) {
          console.error('NextAuth authorize backend error:', err);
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
  secret:
    process.env.NEXTAUTH_SECRET ||
    (process.env.NODE_ENV !== 'production' ? 'dev-only-secret' : undefined),
};

export default NextAuth(authOptions);
