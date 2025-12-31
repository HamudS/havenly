import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

/**
 * Auth callback handler for OAuth providers (Google)
 * This route handles the redirect from OAuth providers after authentication
 */
export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url)
  const code = requestUrl.searchParams.get('code')
  const next = requestUrl.searchParams.get('next') || '/dashboard'
  const error = requestUrl.searchParams.get('error')
  const errorDescription = requestUrl.searchParams.get('error_description')

  // Handle OAuth errors
  if (error) {
    console.error('OAuth error:', error, errorDescription)
    const redirectUrl = new URL('/auth', requestUrl.origin)
    redirectUrl.searchParams.set('error', error)
    if (errorDescription) {
      redirectUrl.searchParams.set('error_description', errorDescription)
    }
    return NextResponse.redirect(redirectUrl)
  }

  if (code) {
    const cookieStore = await cookies()
    
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          get(name: string) {
            return cookieStore.get(name)?.value
          },
          set(name: string, value: string, options: CookieOptions) {
            cookieStore.set({ name, value, ...options })
          },
          remove(name: string, options: CookieOptions) {
            cookieStore.set({ name, value: '', ...options })
          },
        },
      }
    )

    try {
      const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code)
      
      if (exchangeError) {
        console.error('Error exchanging code for session:', exchangeError)
        const redirectUrl = new URL('/auth', requestUrl.origin)
        redirectUrl.searchParams.set('error', 'auth_failed')
        return NextResponse.redirect(redirectUrl)
      }

      // Check if user has a baby profile
      const { data: { user } } = await supabase.auth.getUser()
      
      if (user) {
        const { data: babyAccess } = await supabase
          .from('baby_access')
          .select('baby_id')
          .limit(1)

        if (babyAccess && babyAccess.length > 0) {
          // Has baby profile - go to requested page or dashboard
          return NextResponse.redirect(new URL(next, requestUrl.origin))
        } else {
          // No baby profile - go to setup
          return NextResponse.redirect(new URL('/baby-setup', requestUrl.origin))
        }
      }
    } catch (err) {
      console.error('Callback error:', err)
      const redirectUrl = new URL('/auth', requestUrl.origin)
      redirectUrl.searchParams.set('error', 'callback_failed')
      return NextResponse.redirect(redirectUrl)
    }
  }

  // No code provided, redirect to auth page
  return NextResponse.redirect(new URL('/auth', requestUrl.origin))
}
