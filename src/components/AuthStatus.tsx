'use client'

import { useAuth } from '@/contexts/AuthContext'

interface AuthStatusProps {
  showDetails?: boolean
  className?: string
}

export function AuthStatus({ showDetails = false, className = '' }: AuthStatusProps) {
  const { user, session, loading } = useAuth()

  if (loading) {
    return (
      <div className={`text-text-muted ${className}`}>
        <span className="inline-flex items-center">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary mr-2"></div>
          Checking authentication...
        </span>
      </div>
    )
  }

  if (!user || !session) {
    return (
      <div className={`text-text-muted ${className}`}>
        <span className="inline-flex items-center">
          <div className="w-2 h-2 bg-red-500 rounded-full mr-2"></div>
          Not authenticated
        </span>
      </div>
    )
  }

  const isExpiringSoon = session.expires_at 
    ? (session.expires_at * 1000 - Date.now()) < 10 * 60 * 1000 // 10 minutes
    : false

  return (
    <div className={`text-text-muted ${className}`}>
      <span className="inline-flex items-center">
        <div className={`w-2 h-2 rounded-full mr-2 ${
          isExpiringSoon ? 'bg-yellow-500' : 'bg-green-500'
        }`}></div>
        Authenticated
        {showDetails && user.email && (
          <span className="ml-2 text-sm">({user.email})</span>
        )}
      </span>
      
      {showDetails && session.expires_at && (
        <div className="text-xs mt-1">
          Session expires: {new Date(session.expires_at * 1000).toLocaleString()}
          {isExpiringSoon && (
            <span className="text-yellow-600 ml-2">(expires soon)</span>
          )}
        </div>
      )}
    </div>
  )
}