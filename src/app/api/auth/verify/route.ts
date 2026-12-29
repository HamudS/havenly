import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

// Created per request, so the app can be built without Supabase keys (demo mode)
const getSupabase = () =>
  createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!)

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const token_hash = searchParams.get('token_hash')
  const type = searchParams.get('type')
  const next = searchParams.get('next') ?? '/dashboard'

  if (token_hash && type) {
    const { error } = await getSupabase().auth.verifyOtp({
      type: type as any,
      token_hash,
    })

    if (!error) {
      // Redirect to the next page or dashboard
      return NextResponse.redirect(new URL(next, request.url))
    }
  }

  // Redirect to auth page with calming error message
  return NextResponse.redirect(new URL('/auth?error=verification_failed', request.url))
}