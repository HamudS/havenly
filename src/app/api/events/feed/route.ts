import { NextResponse } from 'next/server'
import { DatabaseService } from '@/lib/database'
import { getServerUser } from '@/lib/auth-server'
import { createErrorResponse, withRetry } from '@/lib/error-handling'

export async function POST() {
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

    // Create feed event with retry logic
    const event = await withRetry(
      () => DatabaseService.createEvent({
        babyId: baby.id,
        userId: user.id,
        type: 'feed',
        metadata: {}
      }),
      2
    )

    if (!event) {
      const { response } = createErrorResponse(
        'Having trouble logging that feeding. Your information is safe, let\'s try again',
        500,
        'event-logging'
      )
      return response
    }

    return NextResponse.json({
      success: true,
      event,
      message: 'Feeding logged successfully'
    })

  } catch (error) {
    console.error('Error in feed logging:', error)
    const { response } = createErrorResponse(
      error,
      500,
      'event-logging'
    )
    return response
  }
}