'use client'

import { useAuth } from '@/contexts/AuthContext'
import { useRouter } from 'next/navigation'
import { useEffect, ComponentType } from 'react'

interface WithAuthOptions {
  redirectTo?: string
  requireAuth?: boolean
  loadingComponent?: ComponentType
}

export function withAuth<P extends object>(
  WrappedComponent: ComponentType<P>,
  options: WithAuthOptions = {}
) {
  const {
    redirectTo = '/auth',
    requireAuth = true,
    loadingComponent: LoadingComponent
  } = options

  return function AuthenticatedComponent(props: P) {
    const { user, loading } = useAuth()
    const router = useRouter()

    useEffect(() => {
      if (!loading) {
        if (requireAuth && !user) {
          router.push(redirectTo)
        } else if (!requireAuth && user) {
          router.push('/dashboard')
        }
      }
    }, [user, loading, router])

    if (loading) {
      if (LoadingComponent) {
        return <LoadingComponent />
      }
      return (
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-text-muted">Getting you settled...</p>
          </div>
        </div>
      )
    }

    if (requireAuth && !user) {
      return null
    }

    if (!requireAuth && user) {
      return null
    }

    return <WrappedComponent {...props} />
  }
}

// Convenience HOCs
export const withRequiredAuth = <P extends object>(component: ComponentType<P>) =>
  withAuth(component, { requireAuth: true })

export const withGuestOnly = <P extends object>(component: ComponentType<P>) =>
  withAuth(component, { requireAuth: false })