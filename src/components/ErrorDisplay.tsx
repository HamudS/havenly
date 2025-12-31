/**
 * Calming error display component for Havenly
 * Shows error messages in a gentle, anxiety-reducing way
 */

import { useEffect, useState } from 'react'
import { ErrorState } from '@/hooks/useErrorHandling'

interface ErrorDisplayProps {
  error: ErrorState
  onDismiss?: () => void
  className?: string
  position?: 'top' | 'bottom' | 'inline'
}

export function ErrorDisplay({ 
  error, 
  onDismiss, 
  className = '', 
  position = 'top' 
}: ErrorDisplayProps) {
  const [isAnimating, setIsAnimating] = useState(false)

  useEffect(() => {
    if (error.isVisible) {
      setIsAnimating(true)
    } else {
      const timer = setTimeout(() => setIsAnimating(false), 300)
      return () => clearTimeout(timer)
    }
  }, [error.isVisible])

  if (!error.message && !isAnimating) {
    return null
  }

  const getStyles = () => {
    const baseStyles = "transition-all duration-300 ease-out"
    const positionStyles = {
      top: "fixed top-4 left-4 right-4 z-50",
      bottom: "fixed bottom-4 left-4 right-4 z-50",
      inline: "relative w-full"
    }
    
    const typeStyles = {
      error: "bg-red-50 border-red-200 text-red-700",
      warning: "bg-amber-50 border-amber-200 text-amber-700", 
      info: "bg-blue-50 border-blue-200 text-blue-700"
    }

    const visibilityStyles = error.isVisible 
      ? "opacity-100 translate-y-0 scale-100" 
      : "opacity-0 -translate-y-2 scale-95"

    return `${baseStyles} ${positionStyles[position]} ${typeStyles[error.type]} ${visibilityStyles} ${className}`
  }

  const getIcon = () => {
    switch (error.type) {
      case 'error':
        return 'info' // Using info icon instead of error to be less alarming
      case 'warning':
        return 'warning'
      case 'info':
        return 'check_circle'
      default:
        return 'info'
    }
  }

  return (
    <div className={getStyles()}>
      <div className="max-w-md mx-auto">
        <div className="rounded-xl border p-4 shadow-sm backdrop-blur-sm">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 mt-0.5">
              <span className="material-symbols-outlined text-xl">
                {getIcon()}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium leading-relaxed">
                {error.message}
              </p>
            </div>
            {onDismiss && (
              <button
                onClick={onDismiss}
                className="flex-shrink-0 ml-2 p-1 rounded-full hover:bg-black/5 transition-colors"
                aria-label="Dismiss message"
              >
                <span className="material-symbols-outlined text-lg opacity-60">
                  close
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

/**
 * Inline error display for forms
 */
interface InlineErrorProps {
  message?: string
  className?: string
}

export function InlineError({ message, className = '' }: InlineErrorProps) {
  if (!message) return null

  return (
    <div className={`flex items-center gap-2 text-red-600 text-sm mt-1 ${className}`}>
      <span className="material-symbols-outlined text-base">info</span>
      <span>{message}</span>
    </div>
  )
}

/**
 * Success message display
 */
interface SuccessDisplayProps {
  message: string
  isVisible: boolean
  onDismiss?: () => void
  className?: string
}

export function SuccessDisplay({ 
  message, 
  isVisible, 
  onDismiss, 
  className = '' 
}: SuccessDisplayProps) {
  const [isAnimating, setIsAnimating] = useState(false)

  useEffect(() => {
    if (isVisible) {
      setIsAnimating(true)
    } else {
      const timer = setTimeout(() => setIsAnimating(false), 300)
      return () => clearTimeout(timer)
    }
  }, [isVisible])

  if (!message && !isAnimating) {
    return null
  }

  return (
    <div className={`fixed top-4 left-4 right-4 z-50 transition-all duration-300 ease-out ${
      isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'
    } ${className}`}>
      <div className="max-w-md mx-auto">
        <div className="bg-green-50 border border-green-200 text-green-700 rounded-xl p-4 shadow-sm backdrop-blur-sm">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 mt-0.5">
              <span className="material-symbols-outlined text-xl">check_circle</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium leading-relaxed">
                {message}
              </p>
            </div>
            {onDismiss && (
              <button
                onClick={onDismiss}
                className="flex-shrink-0 ml-2 p-1 rounded-full hover:bg-black/5 transition-colors"
                aria-label="Dismiss message"
              >
                <span className="material-symbols-outlined text-lg opacity-60">close</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

/**
 * Loading state with calming message
 */
interface LoadingDisplayProps {
  message?: string
  isVisible: boolean
  className?: string
}

export function LoadingDisplay({ 
  message = "Taking a moment...", 
  isVisible, 
  className = '' 
}: LoadingDisplayProps) {
  if (!isVisible) return null

  return (
    <div className={`fixed inset-0 bg-black/20 backdrop-blur-sm z-50 flex items-center justify-center ${className}`}>
      <div className="bg-white rounded-xl p-6 shadow-lg max-w-sm mx-4">
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 rounded-full bg-[#a8c2b5]/20 flex items-center justify-center">
            <span className="material-symbols-outlined text-[#a8c2b5] animate-pulse">spa</span>
          </div>
          <div>
            <p className="text-[#4A4A4A] font-medium">{message}</p>
            <p className="text-[#757575] text-sm mt-1">Your information is safe</p>
          </div>
        </div>
      </div>
    </div>
  )
}