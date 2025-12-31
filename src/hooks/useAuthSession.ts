'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { sessionManager } from '@/lib/session'
import type { Session } from '@supabase/supabase-js'

export function useAuthSession() {
  const { user, loading } = useAuth()
  const [session, setSession] = useState<Session | null>(null)
  const [sessionLoading, setSessionLoading] = useState(true)

  useEffect(() => {
    let mounted = true

    const getSession = async () => {
      if (!user) {
        setSession(null)
        setSessionLoading(false)
        return
      }

      try {
        const validSession = await sessionManager.getValidSession()
        if (mounted) {
          setSession(validSession)
          setSessionLoading(false)
        }
      } catch (error) {
        console.error('Error getting session:', error)
        if (mounted) {
          setSession(null)
          setSessionLoading(false)
        }
      }
    }

    getSession()

    // Start auto-refresh when user is authenticated
    if (user) {
      sessionManager.startAutoRefresh()
    } else {
      sessionManager.stopAutoRefresh()
    }

    return () => {
      mounted = false
      sessionManager.stopAutoRefresh()
    }
  }, [user])

  return {
    user,
    session,
    loading: loading || sessionLoading,
    isAuthenticated: !!user && !!session,
  }
}