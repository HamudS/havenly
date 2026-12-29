import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { DEMO_MODE } from '@/lib/demo/config'

/**
 * Middleware for authentication and session management
 * Handles session refresh and route protection
 * 
 * SECURITY NOTE: Never use service role key in middleware - it runs on edge
 * and could expose sensitive credentials. Use RLS-enabled client only.
 */
export async function middleware(req: NextRequest) {
  // The demo has no accounts, so there is no session to check
  if (DEMO_MODE) {
    return NextResponse.next()
  }

  // Create response that we'll modify
  let response = NextResponse.next({
    request: { headers: req.headers },
  })

  // Create Supabase client with cookie handling (uses anon key with RLS)
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return req.cookies.get(name)?.value
        },
        set(name: string, value: string, options: CookieOptions) {
          req.cookies.set({ name, value, ...options })
          response = NextResponse.next({
            request: { headers: req.headers },
          })
          response.cookies.set({ name, value, ...options })
        },
        remove(name: string, options: CookieOptions) {
          req.cookies.set({ name, value: '', ...options })
          response = NextResponse.next({
            request: { headers: req.headers },
          })
          response.cookies.set({ name, value: '', ...options })
        },
      },
    }
  )

  // Get current user - validates JWT with auth server for security
  // Note: This adds a network request but ensures the session is authentic
  const { data: { user } } = await supabase.auth.getUser()

  // Define route types
  const pathname = req.nextUrl.pathname
  
  // Auth callback, confirm, and verify - never interfere with these
  const isAuthCallback = pathname.startsWith('/auth/callback') || 
                         pathname.startsWith('/auth/confirm') ||
                         pathname.startsWith('/auth/verify')
  if (isAuthCallback) {
    return response
  }
  
  // Auth page
  const isAuthPage = pathname === '/auth'
  
  // Protected routes that require authentication
  const protectedRoutes = ['/dashboard', '/baby-setup', '/history', '/reassurance', '/data-management', '/profile']
  const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route))
  
  // API routes - let them handle their own auth
  const isApiRoute = pathname.startsWith('/api')
  if (isApiRoute) {
    return response
  }

  // If user is not authenticated and trying to access protected route
  if (isProtectedRoute && !user) {
    const redirectUrl = new URL('/auth', req.url)
    redirectUrl.searchParams.set('next', pathname)
    return NextResponse.redirect(redirectUrl)
  }

  // If user is authenticated and on auth page, redirect to routing page
  // The routing page will check baby profile status client-side
  if (isAuthPage && user) {
    const next = req.nextUrl.searchParams.get('next')
    
    // Check baby_access using RLS-enabled client (user can only see their own records)
    try {
      const { data: babyAccess } = await supabase
        .from('baby_access')
        .select('baby_id')
        .limit(1)

      if (babyAccess && babyAccess.length > 0) {
        // Has baby profile - go to dashboard or requested page
        return NextResponse.redirect(new URL(next || '/dashboard', req.url))
      } else {
        // No baby profile - go to setup
        return NextResponse.redirect(new URL('/baby-setup', req.url))
      }
    } catch {
      // On error, default to baby-setup (safe fallback)
      return NextResponse.redirect(new URL('/baby-setup', req.url))
    }
  }

  // Apply security headers
  const securityHeaders = {
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'X-XSS-Protection': '1; mode=block',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
  }

  Object.entries(securityHeaders).forEach(([key, value]) => {
    response.headers.set(key, value)
  })

  return response
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files (images, etc.)
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
