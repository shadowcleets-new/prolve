import { createServerClient } from '@supabase/ssr'
import { NextResponse } from 'next/server'

export async function updateSession(request) {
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
    }
  )

  // Refresh the auth token
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const pathname = request.nextUrl.pathname;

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

