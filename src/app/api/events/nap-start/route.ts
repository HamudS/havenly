import { NextRequest, NextResponse } from 'next/server'
import { DatabaseService } from '@/lib/database'
import { getServerUser } from '@/lib/auth-server'
import { createErrorResponse, withRetry } from '@/lib/error-handling'

export async function POST(request: NextRequest) {
  try {
    // Get authenticated user
    const user = await getServerUser()
    if (!user?.id) {
      const { response } = createErrorResponse(
        'Let\'s get you signed in to continue',
        401,
        'auth'
      )
      return response
    }

    // Parse request body
    const body = await request.json().catch(() => ({}))
    const { forceOverride = false } = body

    // Get user's baby profiles with retry logic
    const babyProfiles = await withRetry(
      () => DatabaseService.getBabyProfilesForUser(user.id),
      2
    )
    
    if (babyProfiles.length === 0) {
      const { response } = createErrorResponse(
        'Let\'s finish setting up your baby\'s profile first',
        400,
        'baby-setup'
      )
      return response
    }

    // Use the first baby profile (MVP assumes single baby per user)
    const baby = babyProfiles[0]

    // Check if there's already an active nap (unless forcing override)
    if (!forceOverride) {
      const activeNap = await DatabaseService.getActiveNapForBaby(baby.id, user.id)
      if (activeNap) {
        return NextResponse.json(
          { 
            error: 'A nap is already in progress. You can end the current nap or continue tracking',
            activeNap,
            canOverride: true
          },
          { status: 400 }
        )
      }
    }

    // Create nap start event with retry logic
    const event = await withRetry(
      () => DatabaseService.createEvent({
        babyId: baby.id,
        userId: user.id,
        type: 'nap_start',
        metadata: forceOverride ? { manualOverride: true } : {}
      }),
      2
    )

    if (!event) {
      const { response } = createErrorResponse(
        'Having trouble starting nap tracking. Your information is safe, let\'s try again',
        500,
        'event-logging'
      )
      return response
    }

    return NextResponse.json({
      success: true,
      event,
      message: 'Nap started successfully'
    })

  } catch (error) {
    console.error('Error in nap start logging:', error)
    const { response } = createErrorResponse(
      error,
      500,
      'event-logging'
    )
    return response
  }
}