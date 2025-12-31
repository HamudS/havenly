/**
 * Minimal analytics tracking for Havenly MVP
 * Only tracks core functionality metrics, no personal data
 * Complies with privacy-first approach
 */

interface AnalyticsEvent {
  event: string
  timestamp: Date
  sessionId: string
  metadata?: Record<string, string | number | boolean>
}

/**
 * Core events we track for functionality (no personal data)
 */
export const ANALYTICS_EVENTS = {
  // Authentication flow
  AUTH_MAGIC_LINK_REQUESTED: 'auth_magic_link_requested',
  AUTH_SUCCESS: 'auth_success',
  AUTH_FAILED: 'auth_failed',
  
  // Baby setup flow
  BABY_SETUP_STARTED: 'baby_setup_started',
  BABY_SETUP_COMPLETED: 'baby_setup_completed',
  
  // Event logging (core functionality)
  EVENT_LOGGED: 'event_logged',
  
  // AI reassurance usage
  REASSURANCE_REQUESTED: 'reassurance_requested',
  REASSURANCE_GENERATED: 'reassurance_generated',
  
  // Navigation patterns
  PAGE_VIEW: 'page_view',
  
  // Error tracking (for reliability)
  ERROR_OCCURRED: 'error_occurred',
} as const

type AnalyticsEventType = typeof ANALYTICS_EVENTS[keyof typeof ANALYTICS_EVENTS]

/**
 * Simple analytics client that respects privacy
 */
class PrivacyFirstAnalytics {
  private sessionId: string
  private isEnabled: boolean
  
  constructor() {
    this.sessionId = this.generateSessionId()
    this.isEnabled = process.env.NODE_ENV === 'production' && 
                     process.env.NEXT_PUBLIC_ANALYTICS_ENABLED === 'true'
  }
  
  private generateSessionId(): string {
    // Generate anonymous session ID (no personal data)
    return 'session_' + Math.random().toString(36).substring(2) + Date.now().toString(36)
  }
  
  /**
   * Track core functionality events only
   */
  track(event: AnalyticsEventType, metadata?: Record<string, string | number | boolean>): void {
    if (!this.isEnabled) {
      return
    }
    
    const analyticsEvent: AnalyticsEvent = {
      event,
      timestamp: new Date(),
      sessionId: this.sessionId,
      metadata: this.sanitizeMetadata(metadata)
    }
    
    // In MVP, just log to console (replace with proper analytics service)
    if (process.env.NODE_ENV === 'development') {
      console.log('[Analytics]', analyticsEvent)
    }
    
    // Send to analytics service (implement based on chosen provider)
    this.sendToAnalyticsService(analyticsEvent)
  }
  
  /**
   * Sanitize metadata to ensure no personal data is tracked
   */
  private sanitizeMetadata(metadata?: Record<string, string | number | boolean>): Record<string, string | number | boolean> | undefined {
    if (!metadata) return undefined
    
    const sanitized: Record<string, string | number | boolean> = {}
    
    // Only allow specific, non-personal metadata keys
    const allowedKeys = [
      'event_type', 'page_path', 'error_type', 'duration_ms', 
      'success', 'retry_count', 'user_agent_type'
    ]
    
    Object.entries(metadata).forEach(([key, value]) => {
      if (allowedKeys.includes(key)) {
        sanitized[key] = value
      }
    })
    
    return Object.keys(sanitized).length > 0 ? sanitized : undefined
  }
  
  /**
   * Send event to analytics service
   */
  private async sendToAnalyticsService(event: AnalyticsEvent): Promise<void> {
    try {
      // For MVP, we'll use a simple endpoint
      // In production, replace with proper analytics service (PostHog, Mixpanel, etc.)
      if (typeof window !== 'undefined') {
        await fetch('/api/analytics/track', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(event),
        })
      }
    } catch (error) {
      // Fail silently - analytics should never break the app
      console.warn('[Analytics] Failed to send event:', error)
    }
  }
  
  /**
   * Track page views (for navigation patterns)
   */
  trackPageView(path: string): void {
    this.track(ANALYTICS_EVENTS.PAGE_VIEW, {
      page_path: path,
    })
  }
  
  /**
   * Track errors for reliability monitoring
   */
  trackError(error: Error, context?: string): void {
    this.track(ANALYTICS_EVENTS.ERROR_OCCURRED, {
      error_type: error.name,
      context: context || 'unknown',
    })
  }
  
  /**
   * Track authentication events
   */
  trackAuth(event: 'requested' | 'success' | 'failed'): void {
    const eventMap = {
      requested: ANALYTICS_EVENTS.AUTH_MAGIC_LINK_REQUESTED,
      success: ANALYTICS_EVENTS.AUTH_SUCCESS,
      failed: ANALYTICS_EVENTS.AUTH_FAILED,
    }
    
    this.track(eventMap[event])
  }
  
  /**
   * Track baby setup flow
   */
  trackBabySetup(event: 'started' | 'completed'): void {
    const eventMap = {
      started: ANALYTICS_EVENTS.BABY_SETUP_STARTED,
      completed: ANALYTICS_EVENTS.BABY_SETUP_COMPLETED,
    }
    
    this.track(eventMap[event])
  }
  
  /**
   * Track event logging (core functionality)
   */
  trackEventLogged(eventType: string): void {
    this.track(ANALYTICS_EVENTS.EVENT_LOGGED, {
      event_type: eventType,
    })
  }
  
  /**
   * Track AI reassurance usage
   */
  trackReassurance(event: 'requested' | 'generated', duration?: number): void {
    const eventMap = {
      requested: ANALYTICS_EVENTS.REASSURANCE_REQUESTED,
      generated: ANALYTICS_EVENTS.REASSURANCE_GENERATED,
    }
    
    this.track(eventMap[event], duration ? { duration_ms: duration } : undefined)
  }
}

// Export singleton instance
export const analytics = new PrivacyFirstAnalytics()

/**
 * React hook for analytics in components
 */
export function useAnalytics() {
  return {
    track: analytics.track.bind(analytics),
    trackPageView: analytics.trackPageView.bind(analytics),
    trackError: analytics.trackError.bind(analytics),
    trackAuth: analytics.trackAuth.bind(analytics),
    trackBabySetup: analytics.trackBabySetup.bind(analytics),
    trackEventLogged: analytics.trackEventLogged.bind(analytics),
    trackReassurance: analytics.trackReassurance.bind(analytics),
  }
}