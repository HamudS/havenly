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

    // Check if there's an active nap to end (unless forcing override)
    const activeNap = await DatabaseService.getActiveNapForBaby(baby.id, user.id)
    
    if (!activeNap && !forceOverride) {
      return NextResponse.json(
        { 
          error: 'No active nap to end right now. You can start a new nap or continue tracking',
          canOverride: true
        },
        { status: 400 }
      )
    }

    let durationMinutes = 0
    let metadata: any = {}

    if (activeNap) {
      // Calculate nap duration from active nap
      const napStartTime = new Date(activeNap.timestamp)
      const napEndTime = new Date()
      durationMinutes = Math.round((napEndTime.getTime() - napStartTime.getTime()) / (1000 * 60))
      
      metadata = {
        napStartId: activeNap.id,
        napStartTime: activeNap.timestamp
      }
    } else if (forceOverride) {
      // Manual override - log as standalone nap end
      metadata = { manualOverride: true }
    }

    // Create nap end event with retry logic
    const event = await withRetry(
      () => DatabaseService.createEvent({
        babyId: baby.id,
        userId: user.id,
        type: 'nap_end',
        duration: durationMinutes > 0 ? durationMinutes : undefined,
        metadata
      }),
      2
    )

    if (!event) {
      const { response } = createErrorResponse(
        'Having trouble ending nap tracking. Your information is safe, let\'s try again',
        500,
        'event-logging'
      )
      return response
    }

    return NextResponse.json({
      success: true,
      event,
      napDuration: durationMinutes,
      message: durationMinutes > 0 
        ? `Nap ended successfully (${durationMinutes} minutes)`
        : 'Nap logged successfully'
    })

  } catch (error) {
    console.error('Error in nap end logging:', error)
    const { response } = createErrorResponse(
      error,
      500,
      'event-logging'
    )
    return response
  }
}