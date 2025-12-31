import { NextRequest, NextResponse } from 'next/server'
import { DatabaseService } from '@/lib/database'
import { getServerUser } from '@/lib/auth-server'
import { createErrorResponse, withRetry } from '@/lib/error-handling'

export async function GET(request: NextRequest) {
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

    // Get query parameters
    const { searchParams } = new URL(request.url)
    const limit = searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : 20
    const startDate = searchParams.get('startDate') ? new Date(searchParams.get('startDate')!) : undefined
    const endDate = searchParams.get('endDate') ? new Date(searchParams.get('endDate')!) : undefined

    // Get user's baby profiles with retry logic
    const babyProfiles = await withRetry(
      () => DatabaseService.getBabyProfilesForUser(user.id),
      2
    )
    
    if (babyProfiles.length === 0) {
      return NextResponse.json([])
    }

    // Use the first baby profile (MVP assumes single baby per user)
    const baby = babyProfiles[0]

    // Get events for the baby with retry logic
    const events = await withRetry(
      () => DatabaseService.getEventsForBaby(
        baby.id,
        user.id,
        limit,
        startDate,
        endDate
      ),
      2
    )

    // No caching - always return fresh data
    const response = NextResponse.json({ events })
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate')
    
    return response

  } catch (error) {
    console.error('Error getting event history:', error)
    const { response } = createErrorResponse(
      'Having trouble loading your activity history. Let\'s try again',
      500,
      'general'
    )
    return response
  }
}