import type { NextAuthConfig } from 'next-auth';

export const authConfig = {
  pages: {
    signIn: '/authentication',
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const isOnAuthPage = nextUrl.pathname.startsWith('/authentication');

      if (isOnAuthPage) {
        if (isLoggedIn) {
          return Response.redirect(new URL('/dashboard', nextUrl));
        }
        return true;
      }

      return isLoggedIn;
    },
  },
  providers: [], // les providers sont ajoutés dans auth.ts (pas edge-compatible)
} satisfies NextAuthConfig;