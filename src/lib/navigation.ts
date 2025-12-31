import React from 'react'
import { User } from '@supabase/supabase-js'

export interface NavigationState {
  user: User | null
  hasBabyProfile: boolean
  isLoading: boolean
}

export class NavigationManager {
  /**
   * Determines the appropriate route for a user based on their state
   */
  static getAppropriateRoute(state: NavigationState): string {
    const { user, hasBabyProfile, isLoading } = state

    // Still loading - stay where we are
    if (isLoading) {
      return window.location.pathname
    }

    // Not authenticated - go to auth
    if (!user) {
      return '/auth'
    }

    // Authenticated but no baby profile - go to setup
    if (!hasBabyProfile) {
      return '/baby-setup'
    }

    // Fully set up - go to dashboard
    return '/dashboard'
  }

  /**
   * Checks if the current route is appropriate for the user's state
   */
  static isRouteAppropriate(currentPath: string, state: NavigationState): boolean {
    const { user, hasBabyProfile, isLoading } = state
    
    // Public routes that don't require authentication
    const publicRoutes = ['/', '/auth', '/privacy']
    if (publicRoutes.some(route => currentPath === route || currentPath.startsWith(route + '/'))) {
      return true
    }
    
    const appropriateRoute = this.getAppropriateRoute(state)
    
    // Allow some flexibility for related routes
    if (appropriateRoute === '/dashboard') {
      const allowedRoutes = ['/dashboard', '/history', '/reassurance', '/data-management', '/privacy', '/profile']
      return allowedRoutes.some(route => currentPath.startsWith(route))
    }

    return currentPath === appropriateRoute
  }

  /**
   * Gets the next URL parameter for redirecting after auth
   */
  static getNextUrl(currentPath: string): string | null {
    const protectedRoutes = ['/dashboard', '/history', '/reassurance', '/baby-setup']
    
    if (protectedRoutes.some(route => currentPath.startsWith(route))) {
      return currentPath
    }

    return null
  }

  /**
   * Handles post-authentication routing
   */
  static getPostAuthRoute(user: User, hasBabyProfile: boolean, nextUrl?: string): string {
    // If there's a specific next URL and user is fully set up, use it
    if (nextUrl && hasBabyProfile) {
      return nextUrl
    }

    // Otherwise follow the normal flow
    return this.getAppropriateRoute({
      user,
      hasBabyProfile,
      isLoading: false
    })
  }
}

/**
 * Hook for managing navigation state
 */
export function useNavigationState(user: User | null, authLoading: boolean) {
  const [hasBabyProfile, setHasBabyProfile] = React.useState<boolean | null>(null) // null = not checked yet
  const [checkingProfile, setCheckingProfile] = React.useState(false)
  const checkedUserIdRef = React.useRef<string | null>(null)

  // Function to force re-check of baby profile
  const refreshBabyProfile = React.useCallback(() => {
    checkedUserIdRef.current = null
    setHasBabyProfile(null)
  }, [])

  React.useEffect(() => {
    // If auth is still loading, don't do anything yet
    if (authLoading) {
      return
    }

    // Reset when user is null (logged out)
    if (!user) {
      setHasBabyProfile(null)
      setCheckingProfile(false)
      checkedUserIdRef.current = null
      return
    }

    // Only check once per user session
    if (checkedUserIdRef.current === user.id) {
      return
    }
    
    const checkBabyProfile = async () => {
      setCheckingProfile(true)
      
      try {
        const response = await fetch('/api/baby/profile', {
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
        })
        
        // Mark as checked AFTER the request completes
        checkedUserIdRef.current = user.id
        
        if (response.ok) {
          const data = await response.json()
          setHasBabyProfile(data.hasProfile === true)
        } else {
          // 401 or 404 means no profile - that's expected
          setHasBabyProfile(false)
        }
      } catch (error) {
        // Network error - assume no profile but don't cache this failure
        console.warn('Baby profile check failed:', error)
        setHasBabyProfile(false)
        checkedUserIdRef.current = null // Allow retry on next render
      } finally {
        setCheckingProfile(false)
      }
    }

    checkBabyProfile()
  }, [user?.id, authLoading])

  // isLoading is true if:
  // 1. Auth is still loading, OR
  // 2. We have a user but haven't checked their profile yet (hasBabyProfile is null and we're checking)
  const isLoading = authLoading || (user !== null && (hasBabyProfile === null || checkingProfile))

  return {
    user,
    hasBabyProfile: hasBabyProfile ?? false,
    isLoading,
    refreshBabyProfile
  }
}