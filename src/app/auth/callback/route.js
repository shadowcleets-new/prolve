import { createClient } from '@/utils/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  // if "next" is in search params, use it as the redirection URL
  const next = searchParams.get('next') ?? '/admin'

  console.log('Auth Callback Triggered:', {
    hasCode: !!code,
    next,
    origin,
    url: request.url
  })

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    
    if (!error) {
      const forwardedHost = request.headers.get('x-forwarded-host')
      const forwardedProto = request.headers.get('x-forwarded-proto') || 'https'
      const isLocalEnv = process.env.NODE_ENV === 'development'

      console.log('Auth Exchange Successful. Redirecting to:', next)

      if (isLocalEnv) {
        return NextResponse.redirect(`${origin}${next}`)
      } else if (forwardedHost) {
        return NextResponse.redirect(`${forwardedProto}://${forwardedHost}${next}`)
      } else {
        return NextResponse.redirect(`${origin}${next}`)
      }
    } else {
      console.error('Auth Exchange Error:', error.message)
    }
  }

  // return the user to an error page with instructions
  const errorMsg = code ? 'Auth code exchange failed' : 'No auth code provided'
  return NextResponse.redirect(`${origin}/admin/login?error=${encodeURIComponent(errorMsg)}`)
}
