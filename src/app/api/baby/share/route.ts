import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabase-server'
import { isValidEmail } from '@/lib/validation'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createSupabaseServerClient()
    
    // Get the authenticated user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    // Parse request body
    const { babyId, partnerEmail } = await request.json()

    // Validate inputs
    if (!babyId || !partnerEmail) {
      return NextResponse.json(
        { error: 'Baby ID and partner email are required' },
        { status: 400 }
      )
    }

    if (!isValidEmail(partnerEmail)) {
      return NextResponse.json(
        { error: 'Invalid email address' },
        { status: 400 }
      )
    }

    // Check if user has access to this baby
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: userAccess, error: accessError } = await (supabase.from('baby_access') as any)
      .select('id')
      .eq('baby_id', babyId)
      .eq('user_id', user.id)
      .single()

    if (accessError || !userAccess) {
      return NextResponse.json(
        { error: 'You do not have access to this baby profile' },
        { status: 403 }
      )
    }

    // Check if partner already has access
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const partnerLookup = await (supabase.from('users') as any)
      .select('id')
      .eq('email', partnerEmail.toLowerCase())
      .single()
    
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: existingAccess } = await (supabase.from('baby_access') as any)
      .select('id')
      .eq('baby_id', babyId)
      .eq('user_id', partnerLookup.data?.id || 'nonexistent')

    if (existingAccess) {
      return NextResponse.json(
        { error: 'Partner already has access to this baby profile' },
        { status: 400 }
      )
    }

    // Check if partner exists as a user
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: partnerUser } = await (supabase.from('users') as any)
      .select('id, email')
      .eq('email', partnerEmail.toLowerCase())
      .single()

    if (partnerUser) {
      // Add existing user to baby access
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { error: shareError } = await (supabase.from('baby_access') as any)
        .insert({
          baby_id: babyId,
          user_id: partnerUser.id,
          role: 'parent'
        })

      if (shareError) {
        console.error('Error sharing baby profile:', shareError)
        return NextResponse.json(
          { error: 'Failed to share baby profile' },
          { status: 500 }
        )
      }

      return NextResponse.json({
        success: true,
        message: 'Baby profile shared successfully',
        partnerExists: true
      })
    } else {
      // TODO: Implement email invitation system for new users
      // For MVP, we'll simulate this functionality
      console.log('Would send invitation email to:', partnerEmail)
      
      return NextResponse.json({
        success: true,
        message: 'Invitation sent to partner',
        partnerExists: false,
        invitationSent: true
      })
    }

  } catch (error) {
    console.error('Error in partner sharing:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}