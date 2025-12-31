/**
 * Session management utilities for Havenly
 * Handles session validation, refresh, and lifecycle
 */

import { createSupabaseClient } from './supabase'
import type { Session } from '@supabase/supabase-js'

// Session refresh interval (45 minutes - tokens expire after 1 hour)
const REFRESH_INTERVAL = 45 * 60 * 1000

// Minimum time between refresh attempts (prevent rapid refreshes)
const MIN_REFRESH_INTERVAL = 5000

class SessionManager {
  private refreshTimer: NodeJS.Timeout | null = null
  private lastRefreshTime: number = 0
  private isRefreshing: boolean = false

  /**
   * Get the current valid session, refreshing if needed
   */
  async getValidSession(): Promise<Session | null> {
    try {
      const supabase = createSupabaseClient()
      const { data: { session }, error } = await supabase.auth.getSession()
      
      if (error) {
        console.error('Error getting session:', error)
        return null
      }
      
      if (!session) {
        return null
      }
      
      // Check if session is about to expire (within 5 minutes)
      const expiresAt = session.expires_at ? session.expires_at * 1000 : 0
      const fiveMinutes = 5 * 60 * 1000
      
      if (expiresAt && Date.now() > expiresAt - fiveMinutes) {
        // Session is about to expire, refresh it
        return await this.refreshSession()
      }
      
      return session
    } catch (error) {
      console.error('Error in getValidSession:', error)
      return null
    }
  }

  /**
   * Refresh the current session
   */
  async refreshSession(): Promise<Session | null> {
    // Prevent concurrent refreshes
    if (this.isRefreshing) {
      return null
    }

    // Debounce rapid refresh attempts
    const now = Date.now()
    if (now - this.lastRefreshTime < MIN_REFRESH_INTERVAL) {
      return null
    }

    this.isRefreshing = true
    this.lastRefreshTime = now

    try {
      const supabase = createSupabaseClient()
      const { data: { session }, error } = await supabase.auth.refreshSession()
      
      if (error) {
        console.error('Error refreshing session:', error)
        return null
      }
      
      return session
    } catch (error) {
      console.error('Error in refreshSession:', error)
      return null
    } finally {
      this.isRefreshing = false
    }
  }

  /**
   * Start automatic session refresh
   */
  startAutoRefresh(): void {
    // Clear any existing timer
    this.stopAutoRefresh()
    
    // Set up periodic refresh
    this.refreshTimer = setInterval(async () => {
      await this.refreshSession()
    }, REFRESH_INTERVAL)
  }

  /**
   * Stop automatic session refresh
   */
  stopAutoRefresh(): void {
    if (this.refreshTimer) {
      clearInterval(this.refreshTimer)
      this.refreshTimer = null
    }
  }

  /**
   * Handle visibility change (refresh when tab becomes visible)
   */
  handleVisibilityChange(): void {
    if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
      // Refresh session when tab becomes visible (with debounce)
      this.refreshSession()
    }
  }
}

// Export singleton instance
export const sessionManager = new SessionManager()

// Set up visibility change listener (client-side only)
if (typeof window !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    sessionManager.handleVisibilityChange()
  })
}
