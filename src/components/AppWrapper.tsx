'use client'

import React from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { useRouter, usePathname } from 'next/navigation'
import { useNavigationState } from '@/lib/navigation'
import { ErrorBoundary } from './ErrorBoundary'
import { ErrorDisplay } from './ErrorDisplay'
import { useErrorHandling } from '@/hooks/useErrorHandling'
import { InstallBanner } from './InstallBanner'
import { UpdateBanner } from './UpdateBanner'
import { OfflineIndicator } from './OfflineIndicator'
import { DemoBanner } from './DemoBanner'
import { DEMO_MODE } from '@/lib/demo/config'
import { usePerformance } from '@/hooks/usePerformance'

interface AppWrapperProps {
  children: React.ReactNode
}

function AppContent({ children }: AppWrapperProps) {
  const { user, loading } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  const navigationState = useNavigationState(user, loading)
  
  // Performance monitoring
  usePerformance()
  
  // Only use error handling for actual user-facing errors, not navigation
  const { error } = useErrorHandling({
    context: 'general',
    enableOptimisticUI: false
  })

  // Handle navigation flow - silently, without showing errors
  React.useEffect(() => {
    // Skip navigation logic for auth-related pages and public pages
    if (pathname.startsWith('/auth') || pathname === '/' || pathname === '/privacy' || pathname === '/offline') {
      return
    }

    // Don't redirect while still loading
    if (navigationState.isLoading) {
      return
    }

    // If user is not authenticated, redirect to auth
    if (!navigationState.user) {
      router.push('/auth')
      return
    }

    // If user has no baby profile and is NOT on baby-setup, redirect there
    if (!navigationState.hasBabyProfile && pathname !== '/baby-setup') {
      router.push('/baby-setup')
      return
    }

    // If user has baby profile and is on baby-setup, redirect to dashboard
    if (navigationState.hasBabyProfile && pathname === '/baby-setup') {
      router.push('/dashboard')
      return
    }

    // Otherwise, user is on an appropriate route - do nothing
  }, [navigationState.isLoading, navigationState.user, navigationState.hasBabyProfile, pathname, router])

  // Show loading state only for protected routes while determining navigation
  const protectedRoutes = ['/dashboard', '/baby-setup', '/history', '/reassurance', '/data-management', '/profile']
  const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route))
  
  if (navigationState.isLoading && isProtectedRoute) {
    return (
      <div className="min-h-screen bg-transparent flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 rounded-full bg-sage/20 flex items-center justify-center mx-auto mb-4">
            <span className="material-symbols-outlined text-sage-ink animate-pulse">
              spa
            </span>
          </div>
          <p className="text-muted text-sm">Getting you settled...</p>
        </div>
      </div>
    )
  }

  return (
    <>
      {DEMO_MODE && <DemoBanner />}
      <UpdateBanner />
      <ErrorDisplay error={error} position="top" />
      {children}
      {!DEMO_MODE && <InstallBanner />}
      <OfflineIndicator />
    </>
  )
}

export function AppWrapper({ children }: AppWrapperProps) {
  return (
    <ErrorBoundary
      onError={(error, errorInfo) => {
        // Log error for monitoring (in production, send to error tracking service)
        console.error('App Error Boundary:', error, errorInfo)
      }}
    >
      <AppContent>{children}</AppContent>
    </ErrorBoundary>
  )
}