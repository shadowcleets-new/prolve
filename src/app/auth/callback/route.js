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
      console.log('Auth Exchange Successful. Redirecting to:', next)
      return NextResponse.redirect(`${origin}${next}`)
    } else {
      console.error('Auth Exchange Error:', error.message)
    }
  }

  // return the user to an error page with instructions
  const errorMsg = code ? 'Auth code exchange failed' : 'No auth code provided'
  console.log('Auth Exchange Failed. Redirecting to login with error:', errorMsg)
  return NextResponse.redirect(`${origin}/admin/login?error=${encodeURIComponent(errorMsg)}`)
}
