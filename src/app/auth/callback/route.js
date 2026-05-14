import { createClient } from '@/utils/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  // if "next" is in search params, use it as the redirection URL
  const next = searchParams.get('next')
  // Validate "next" to prevent open redirects
  let validatedNext = '/admin'
  if (next && next.startsWith('/') && !next.startsWith('//')) {
    validatedNext = next
  }

  console.log('Auth Callback Debug:', {
    code: code ? 'PRESENT' : 'MISSING',
    next: validatedNext,
    origin
  })

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    
    if (!error) {
      // Ensure we redirect to the correct origin and path
      const redirectUrl = new URL(validatedNext, origin).toString()
      console.log('Auth Exchange Successful. Redirecting to:', redirectUrl)
      
      // Use a fresh response to ensure cookies are set
      const response = NextResponse.redirect(redirectUrl)
      return response
    } else {
      console.error('Auth Exchange Error:', error.message)
    }
  }

  // If we're here, something failed. Redirect to login with error.
  const errorMsg = code ? 'Auth code exchange failed' : 'No auth code provided'
  console.log('Auth Exchange Failed. Error:', errorMsg)
  
  const loginErrorUrl = new URL('/admin/login', origin)
  loginErrorUrl.searchParams.set('error', errorMsg)
  
  return NextResponse.redirect(loginErrorUrl.toString())
}
