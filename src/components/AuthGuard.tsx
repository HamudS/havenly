'use client'

import { useAuth } from '@/contexts/AuthContext'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

interface AuthGuardProps {
  children: React.ReactNode
  fallback?: React.ReactNode
  redirectTo?: string
}

export function AuthGuard({ 
  children, 
  fallback = <AuthLoadingSpinner />, 
  redirectTo = '/auth' 
}: AuthGuardProps) {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !user) {
      router.push(redirectTo)
    }
  }, [user, loading, router, redirectTo])

  if (loading) {
    return <>{fallback}</>
  }

  if (!user) {
    return null
  }

  return <>{children}</>
}

export function RequireAuth({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      {children}
    </AuthGuard>
  )
}

function AuthLoadingSpinner() {
  return (
    <div className="min-h-screen bg-[#FAF9F7] flex items-center justify-center">
      <div className="text-center">
        <div className="w-12 h-12 rounded-full bg-[#a8c2b5]/20 flex items-center justify-center mx-auto mb-4">
          <span className="material-symbols-outlined text-[#a8c2b5] animate-pulse">
            spa
          </span>
        </div>
        <p className="text-[#757575] text-sm">Getting you settled...</p>
      </div>
    </div>
  )
}