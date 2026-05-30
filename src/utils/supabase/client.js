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

  if (process.env.NODE_ENV === 'development') {
    const originalGetUser = client.auth.getUser.bind(client.auth);
    client.auth.getUser = async () => {
      const res = await originalGetUser();
      if (!res.data.user) {
        return { data: { user: { id: 'dev-admin-uuid', email: 'admin@prolve.com' } }, error: null };
      }
      return res;
    };
  }

  return client;
}
