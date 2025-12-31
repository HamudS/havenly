import { NextRequest, NextResponse } from 'next/server'
import { applySecurityHeaders, checkRateLimit, rateLimits } from '@/lib/security'

/**
 * Analytics tracking endpoint
 * Only accepts minimal, non-personal data for core functionality tracking
 */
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
          { error: 'Rate limit exceeded' },
          { status: 429 }
        )
      )
    }
    
    const body = await request.json()
    
    // Validate the analytics event structure
    if (!body.event || !body.timestamp || !body.sessionId) {
      return applySecurityHeaders(
        NextResponse.json(
          { error: 'Invalid analytics event format' },
          { status: 400 }
        )
      )
    }
    
    // In MVP, we just log the event (replace with proper analytics service)
    console.log('[Analytics Event]', {
      event: body.event,
      timestamp: body.timestamp,
      sessionId: body.sessionId,
      metadata: body.metadata,
    })
    
    // For production, send to analytics service here
    // Example: await sendToPostHog(body) or await sendToMixpanel(body)
    
    return applySecurityHeaders(
      NextResponse.json({ success: true })
    )
  } catch (error) {
    console.error('[Analytics] Error processing event:', error)
    
    return applySecurityHeaders(
      NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      )
    )
  }
}