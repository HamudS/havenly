import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabase-server'
import { applySecurityHeaders, checkRateLimit, rateLimits } from '@/lib/security'

/**
 * Data export endpoint for user transparency
 * Allows users to download all their data in JSON format
 */
export async function GET(request: NextRequest) {
  try {
    // Apply rate limiting (stricter for data export)
    const clientIP = request.headers.get('x-forwarded-for') || 
                     request.headers.get('x-real-ip') || 
                     'unknown'
    const rateLimit = checkRateLimit(clientIP, { requests: 3, window: 300000 }) // 3 requests per 5 minutes
    
    if (!rateLimit.allowed) {
      return applySecurityHeaders(
        NextResponse.json(
          { error: 'Too many export requests. Please try again in a few minutes.' },
          { status: 429 }
        )
      )
    }

    const supabase = await createSupabaseServerClient()
    
    // Get the authenticated user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return applySecurityHeaders(
        NextResponse.json(
          { error: 'Authentication required' },
          { status: 401 }
        )
      )
    }

    // Get user's basic information
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: userProfile } = await (supabase.from('users') as any)
      .select('email, created_at, last_sign_in')
      .eq('id', user.id)
      .single()

    // Get all babies the user has access to
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: babyAccess } = await (supabase.from('baby_access') as any)
      .select(`
        baby_id,
        role,
        created_at,
        babies (
          id,
          name,
          birth_date,
          feeding_type,
          created_at,
          updated_at
        )
      `)
      .eq('user_id', user.id)

    // Get all events for babies the user has access to
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const babyIds = (babyAccess as any[])?.map((access: any) => access.baby_id) || []
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: events } = await (supabase.from('events') as any)
      .select('*')
      .in('baby_id', babyIds)
      .order('timestamp', { ascending: false })

    // Get reassurance metadata (without actual content for privacy)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: reassuranceMetadata } = await (supabase.from('reassurance_metadata') as any)
      .select('baby_id, created_at')
      .in('baby_id', babyIds)
      .order('created_at', { ascending: false })

    // Compile the export data
    const exportData = {
      exportInfo: {
        exportDate: new Date().toISOString(),
        exportedBy: user.email,
        dataTypes: ['profile', 'babies', 'events', 'reassurance_interactions'],
        note: 'This export contains all your personal data stored in Havenly. AI-generated content is not included to protect privacy.'
      },
      userProfile: {
        email: userProfile?.email,
        accountCreated: userProfile?.created_at,
        lastSignIn: userProfile?.last_sign_in
      },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      babies: (babyAccess as any[])?.map((access: any) => ({
        babyId: access.babies?.id,
        name: access.babies?.name,
        birthDate: access.babies?.birth_date,
        feedingType: access.babies?.feeding_type,
        yourRole: access.role,
        accessGranted: access.created_at,
        profileCreated: access.babies?.created_at,
        profileUpdated: access.babies?.updated_at
      })) || [],
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      events: (events as any[])?.map((event: any) => ({
        babyId: event.baby_id,
        eventType: event.event_type,
        timestamp: event.timestamp,
        durationMinutes: event.duration_minutes,
        loggedBy: event.user_id === user.id ? 'you' : 'partner',
        metadata: event.metadata
      })) || [],
      reassuranceInteractions: {
        totalInteractions: reassuranceMetadata?.length || 0,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        interactions: (reassuranceMetadata as any[])?.map((interaction: any) => ({
          babyId: interaction.baby_id,
          requestedAt: interaction.created_at
        })) || [],
        note: 'AI-generated content is not included in exports to protect privacy and prevent potential misuse.'
      },
      summary: {
        totalBabies: babyAccess?.length || 0,
        totalEvents: events?.length || 0,
        totalReassuranceRequests: reassuranceMetadata?.length || 0,
        dataRetentionPolicy: 'Your data is retained as long as your account is active. You can delete your account and all associated data at any time.',
        privacyNote: 'This data is never sold or shared with third parties. It is used solely to provide you with personalized, calming reassurance about your baby.'
      }
    }

    // Return the data as JSON with appropriate headers
    const response = NextResponse.json(exportData, {
      headers: {
        'Content-Disposition': `attachment; filename="havenly-data-export-${new Date().toISOString().split('T')[0]}.json"`,
        'Content-Type': 'application/json',
      }
    })

    return applySecurityHeaders(response)

  } catch (error) {
    console.error('Data export error:', error)
    
    return applySecurityHeaders(
      NextResponse.json(
        { error: 'Unable to export data at this time. Please try again later.' },
        { status: 500 }
      )
    )
  }
}