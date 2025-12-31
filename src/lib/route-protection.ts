import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerClient } from './supabase-server'

export async function withAuthProtection(
  handler: (req: NextRequest, context: { user: any }) => Promise<NextResponse>,
  options: { requireAuth?: boolean } = { requireAuth: true }
) {
  return async (req: NextRequest) => {
    const supabase = await createSupabaseServerClient()
    
    try {
      const { data: { user }, error } = await supabase.auth.getUser()
      
      if (options.requireAuth && (!user || error)) {
        return NextResponse.json(
          { error: 'Authentication required' },
          { status: 401 }
        )
      }
      
      if (!options.requireAuth && user) {
        return NextResponse.json(
          { error: 'Already authenticated' },
          { status: 403 }
        )
      }
      
      return handler(req, { user })
    } catch (error) {
      console.error('Auth protection error:', error)
      return NextResponse.json(
        { error: 'Authentication error' },
        { status: 500 }
      )
    }
  }
}

export function requireApiAuth(
  handler: (req: NextRequest, context: { user: any }) => Promise<NextResponse>
) {
  return withAuthProtection(handler, { requireAuth: true })
}

export function requireApiGuest(
  handler: (req: NextRequest, context: { user: any }) => Promise<NextResponse>
) {
  return withAuthProtection(handler, { requireAuth: false })
}