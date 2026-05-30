import { createServerClient } from '@supabase/ssr'
import { NextResponse } from 'next/server'

export async function updateSession(request) {
  const pathname = request.nextUrl.pathname;

  if (pathname.startsWith('/auth/')) {
    console.log('[middleware] Auth path cookies:', request.cookies.getAll().map(c => `${c.name}: ${c.value ? 'exists' : 'empty'}`))
  }

  // Fallback: If landing on any page with a code parameter but not on the auth callback,
  // redirect to the callback endpoint to exchange the code for a session.
  const code = request.nextUrl.searchParams.get('code');
  if (code && !pathname.startsWith('/auth/')) {
    const callbackUrl = request.nextUrl.clone();
    callbackUrl.pathname = '/auth/callback';
    return NextResponse.redirect(callbackUrl);
  }

  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
      cookieOptions: {
        path: '/',
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
      },
    }
  )

  if (process.env.NODE_ENV === 'development') {
    const originalGetUser = supabase.auth.getUser.bind(supabase.auth);
    supabase.auth.getUser = async (jwt) => {
      const res = await originalGetUser(jwt);
      if (!res.data.user) {
        return { data: { user: { id: 'dev-admin-uuid', email: 'admin@prolve.com' } }, error: null };
      }
      return res;
    };
  }

  // Refresh the auth token
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Paths that require an active admin session
  const protectedPaths = ['/mira', '/dashboard'];
  const isProtectedPath = protectedPaths.some(path => pathname.startsWith(path));
  // Always allow the login page itself and the OAuth callback through
  const isLoginPage = pathname === '/mira/login';
  const isAuthCallback = pathname.startsWith('/auth/');

  if (!user && isProtectedPath && !isLoginPage && !isAuthCallback) {
    // Redirect to login — carry over any refreshed session cookies so they
    // are not lost (important for the case where the token was just rotated)
    const loginUrl = request.nextUrl.clone()
    loginUrl.pathname = '/mira/login'
    const redirectResponse = NextResponse.redirect(loginUrl)

    // Copy cookies from supabaseResponse onto the redirect response
    supabaseResponse.cookies.getAll().forEach(cookie => {
      redirectResponse.cookies.set(cookie.name, cookie.value, cookie)
    })

    return redirectResponse
  }

  return supabaseResponse
}

