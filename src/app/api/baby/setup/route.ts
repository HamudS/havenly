import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerClient, createSupabaseAdminClient } from '@/lib/supabase-server'
import { applySecurityHeaders, checkRateLimit, rateLimits, sanitizeInput } from '@/lib/security'
import { analytics } from '@/lib/analytics'
import { validateBabyProfileInput } from '@/lib/validation'
import { createErrorResponse } from '@/lib/error-handling'

export async function POST(request: NextRequest) {
  try {
    // Apply rate limiting
    const clientIP = request.headers.get('x-forwarded-for') || 
                     request.headers.get('x-real-ip') || 
                     'unknown'
    const rateLimit = checkRateLimit(clientIP, rateLimits.logging)
    
    if (!rateLimit.allowed) {
      return applySecurityHeaders(
        NextResponse.json(
          { error: 'Too many requests. Please try again in a moment.' },
          { status: 429 }
        )
      )
    }

    const supabase = await createSupabaseServerClient()
    const supabaseAdmin = createSupabaseAdminClient()
    
    // Get the authenticated user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      const { response } = createErrorResponse(
        'Let\'s get you signed in to continue',
        401,
        'auth'
      )
      return applySecurityHeaders(response)
    }

    // Ensure user exists in our users table (sync with auth.users)
    // Use admin client to bypass RLS for this operation
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error: userUpsertError } = await (supabaseAdmin.from('users') as any).upsert({
      id: user.id,
      email: user.email!,
    }, {
      onConflict: 'id'
    })

    if (userUpsertError) {
      console.error('Error upserting user:', userUpsertError)
      const { response } = createErrorResponse(
        'Having trouble setting up your account. Let\'s try again',
        500,
        'baby-setup'
      )
      return applySecurityHeaders(response)
    }

    // Parse and validate the request body
    const body = await request.json()
    const { babyData, partnerEmail } = body

    console.log('Received baby setup request:', JSON.stringify({ babyData, partnerEmail }))

    // Check if birthDate is provided
    if (!babyData?.birthDate) {
      const { response } = createErrorResponse(
        'Birth date is required to set up your baby\'s profile',
        400,
        'baby-setup'
      )
      return applySecurityHeaders(response)
    }

    // Sanitize partner email input
    const sanitizedPartnerEmail = partnerEmail ? sanitizeInput(partnerEmail.trim()) : null

    // Validate baby profile data
    let validation;
    try {
      validation = validateBabyProfileInput({
        name: babyData.name ? sanitizeInput(babyData.name) : undefined,
        birthDate: babyData.birthDate,
        feedingType: babyData.feedingType
      })
      console.log('Validation result:', JSON.stringify(validation))
    } catch (validationError) {
      console.error('Validation threw an error:', validationError)
      const { response } = createErrorResponse(
        'Let\'s double-check that information',
        400,
        'baby-setup'
      )
      return applySecurityHeaders(response)
    }

    if (!validation.success) {
      const { response } = createErrorResponse(
        validation.issues[0]?.message || 'Let\'s double-check that information',
        400,
        'baby-setup'
      )
      return applySecurityHeaders(response)
    }

    const validatedData = validation.data

    // Create baby profile using admin client to bypass RLS
    // This is safe because we've already authenticated the user
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: baby, error: babyError } = await (supabaseAdmin.from('babies') as any)
      .insert({
        name: validatedData.name || null,
        birth_date: validatedData.birthDate.toISOString().split('T')[0],
        feeding_type: validatedData.feedingType || null
      })
      .select()
      .single()

    if (babyError) {
      console.error('Error creating baby profile:', babyError)
      console.error('Baby data attempted:', {
        name: validatedData.name || null,
        birth_date: validatedData.birthDate.toISOString().split('T')[0],
        feeding_type: validatedData.feedingType || null
      })
      const { response } = createErrorResponse(
        'Having trouble saving your baby\'s information. Let\'s try again',
        500,
        'baby-setup'
      )
      return applySecurityHeaders(response)
    }

    // Create baby access for the current user using admin client
    // This avoids the infinite recursion in RLS policy
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error: accessError } = await (supabaseAdmin.from('baby_access') as any)
      .insert({
        baby_id: baby.id,
        user_id: user.id,
        role: 'parent'
      })

    if (accessError) {
      console.error('Error creating baby access:', accessError)
      console.error('Access data attempted:', {
        baby_id: baby.id,
        user_id: user.id,
        role: 'parent'
      })
      const { response } = createErrorResponse(
        'Having trouble setting up your access. Let\'s try again',
        500,
        'baby-setup'
      )
      return applySecurityHeaders(response)
    }

    // Handle partner invitation if email provided
    let partnerInvited = false
    if (sanitizedPartnerEmail && sanitizedPartnerEmail !== user.email) {
      try {
        // Check if partner already exists as a user
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const { data: existingUser } = await (supabaseAdmin.from('users') as any)
          .select('id')
          .eq('email', sanitizedPartnerEmail.toLowerCase())
          .single()

        if (existingUser) {
          // Add existing user to baby access using admin client
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const { error: partnerAccessError } = await (supabaseAdmin.from('baby_access') as any)
            .insert({
              baby_id: baby.id,
              user_id: existingUser.id,
              role: 'parent'
            })

          if (!partnerAccessError) {
            partnerInvited = true
          }
        } else {
          // TODO: Implement email invitation system for new users
          // For MVP, we'll just log this and handle it later
          console.log('Partner invitation needed for:', sanitizedPartnerEmail)
          partnerInvited = true // Simulate success for now
        }
      } catch (error) {
        console.error('Error handling partner invitation:', error)
        // Don't fail the whole request if partner invitation fails
      }
    }

    // Track successful baby setup
    analytics.trackBabySetup('completed')

    return applySecurityHeaders(
      NextResponse.json({
        success: true,
        baby: {
          id: baby.id,
          name: baby.name,
          birthDate: baby.birth_date,
          feedingType: baby.feeding_type
        },
        partnerInvited
      })
    )

  } catch (error) {
    console.error('Error in baby setup:', error)
    console.error('Error details:', JSON.stringify(error, Object.getOwnPropertyNames(error as object)))
    analytics.trackError(error as Error, 'baby-setup')
    const { response } = createErrorResponse(
      error,
      500,
      'baby-setup'
    )
    return applySecurityHeaders(response)
  }
}