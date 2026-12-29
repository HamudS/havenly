import { NextRequest, NextResponse } from 'next/server'
import { DatabaseService } from '@/lib/database'
import { getServerUser } from '@/lib/auth-server'
import { createErrorResponse, withRetry } from '@/lib/error-handling'

export async function GET(_request: NextRequest) {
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
      return NextResponse.json({
        napState: { isActive: false },
        message: 'Let\'s finish setting up your baby\'s profile first'
      })
    }

    // Use the first baby profile (MVP assumes single baby per user)
    const baby = babyProfiles[0]

    // Get active nap state with retry logic
    const activeNap = await withRetry(
      () => DatabaseService.getActiveNapForBaby(baby.id, user.id),
      2
    )

    const napState = {
      isActive: !!activeNap,
      startTime: activeNap?.timestamp || null,
      napId: activeNap?.id || null
    }

    // No caching - always return fresh data
    const response = NextResponse.json({
      napState,
      baby: {
        id: baby.id,
        name: baby.name
      }
    })
    
    // Prevent caching to ensure fresh data
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate')
    
    return response

  } catch (error) {
    console.error('Error getting current state:', error)
    const { response } = createErrorResponse(
      'Having trouble loading your current state. Let\'s try again',
      500,
      'general'
    )
    return response
  }
}