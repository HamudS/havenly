import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { z } from 'zod'
import { createErrorResponse } from '@/lib/error-handling'

// Created per request, so the app can be built without Supabase keys (demo mode)
const getSupabase = () =>
  createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!)

const magicLinkSchema = z.object({
  email: z.string().email('Please enter a valid email address')
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email } = magicLinkSchema.parse(body)

    const { error } = await getSupabase().auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback`,
      },
    })

    if (error) {
      console.error('Magic link error:', error)
      const { response } = createErrorResponse(
        'Unable to send magic link. Let\'s try that again',
        400,
        'auth'
      )
      return response
    }

    return NextResponse.json({
      message: 'Magic link sent! Check your email to continue.',
    })
  } catch (error) {
    console.error('Magic link request error:', error)
    
    if (error instanceof z.ZodError) {
      const { response } = createErrorResponse(
        error.issues[0].message,
        400,
        'auth'
      )
      return response
    }

    const { response } = createErrorResponse(
      error,
      500,
      'auth'
    )
    return response
  }
}