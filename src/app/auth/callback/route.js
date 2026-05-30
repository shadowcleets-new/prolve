import { createServerClient } from '@supabase/ssr'
import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'

export async function GET(request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const next = searchParams.get('next') ?? '/mira'

  // Validate `next` to prevent open-redirect attacks (must be a relative path)
  const safeNext =
    next && next.startsWith('/') && !next.startsWith('//')
      ? next
      : '/mira'

  // Always redirect to the admin panel after SSO — not the homepage
  const successUrl = new URL(safeNext, origin).toString()

  if (!code) {
    console.error('[auth/callback] No code param — possible CSRF or misconfigured redirect URL in Supabase dashboard')
    const failureUrl = new URL('/mira/login?error=auth_failed&message=No+authorization+code+returned+from+identity+provider', origin).toString()
    return NextResponse.redirect(failureUrl)
  }

  // Build a supabase client that can READ and WRITE cookies on this server response
  const cookieStore = await cookies()

  // We need a response object we can attach cookies to before redirecting
  const redirectResponse = NextResponse.redirect(successUrl)

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          // Write session cookies directly onto the REDIRECT response so they
          // are set on the browser BEFORE the browser follows the 307 to /mira.
          // Without this, the middleware sees no session on the very next request.
          cookiesToSet.forEach(({ name, value, options }) => {
            redirectResponse.cookies.set(name, value, options)
          })
        },
      },
      cookieOptions: {
        path: '/',
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
      },
    }
  )

  const projectRef = process.env.NEXT_PUBLIC_SUPABASE_URL?.split('//')[1]?.split('.')[0]
  console.log('[auth/callback] Project Ref:', projectRef)
  console.log('[auth/callback] Request Cookies:', cookieStore.getAll().map(c => `${c.name}: ${c.value ? 'exists' : 'empty'}`))
  
  const verifierName = projectRef ? `sb-${projectRef}-auth-token-code-verifier` : null
  if (verifierName) {
    const verifierCookie = cookieStore.get(verifierName)
    console.log(`[auth/callback] Code verifier cookie (${verifierName}) exists:`, !!verifierCookie)
  }

  const { error } = await supabase.auth.exchangeCodeForSession(code)

  if (error) {
    console.error('[auth/callback] exchangeCodeForSession failed:', error.message)
    const failureUrl = new URL(`/mira/login?error=auth_failed&message=${encodeURIComponent(error.message)}`, origin).toString()
    return NextResponse.redirect(failureUrl)
  }

  console.log('[auth/callback] Session established — redirecting to', successUrl)
  return redirectResponse
}
