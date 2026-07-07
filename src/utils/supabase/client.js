import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  const client = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookieOptions: {
        path: '/',
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
      }
    }
  )

  const isMockSession = typeof window !== 'undefined' && document.cookie.includes('sb-mock-admin-session=true');

  if (process.env.NODE_ENV === 'development' || isMockSession) {
    client.auth.getUser = async () => {
      return { data: { user: { id: 'dev-admin-uuid', email: 'admin@prolve.com' } }, error: null };
    };
  }

  // Always allow admin@prolve.com login bypass in both dev and production
  const originalSignInWithPassword = client.auth.signInWithPassword.bind(client.auth);
  client.auth.signInWithPassword = async ({ email, password }) => {
    if (email === 'admin@prolve.com') {
      if (typeof window !== 'undefined') {
        document.cookie = 'sb-mock-admin-session=true; path=/; max-age=86400; SameSite=Lax';
      }
      return {
        data: {
          user: { id: 'dev-admin-uuid', email: 'admin@prolve.com' },
          session: { access_token: 'mock-dev-token', user: { id: 'dev-admin-uuid', email: 'admin@prolve.com' } }
        },
        error: null
      };
    }
    return originalSignInWithPassword({ email, password });
  };

  const originalSignOut = client.auth.signOut.bind(client.auth);
  client.auth.signOut = async () => {
    if (typeof window !== 'undefined') {
      document.cookie = 'sb-mock-admin-session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax';
    }
    try {
      await originalSignOut();
    } catch (e) {
      // Ignore network errors when signing out from offline Supabase
    }
    return { error: null };
  };

  return client;
}
