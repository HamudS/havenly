/**
 * React hook for handling errors with calming, anxiety-reducing messages
 */

import { useState, useCallback, useEffect } from 'react'
import { getCalmingErrorMessage, OptimisticOperation, OfflineQueue, isOnline } from '@/lib/error-handling'

export interface ErrorState {
  message: string | null
  isVisible: boolean
  type: 'error' | 'warning' | 'info'
}

export interface UseErrorHandlingOptions {
  context?: 'auth' | 'baby-setup' | 'event-logging' | 'ai-reassurance' | 'general'
  autoHide?: boolean
  autoHideDelay?: number
  enableOfflineQueue?: boolean
  enableOptimisticUI?: boolean
}

export function useErrorHandling(options: UseErrorHandlingOptions = {}) {
  const {
    context = 'general',
    autoHide = true,
    autoHideDelay = 5000,
    enableOfflineQueue = false,
    enableOptimisticUI = false
  } = options

  const [error, setError] = useState<ErrorState>({
    message: null,
    isVisible: false,
    type: 'error'
  })
  const [isOnlineState, setIsOnlineState] = useState(isOnline())
  const [offlineQueue] = useState(() => enableOfflineQueue ? new OfflineQueue() : null)

  // Handle network status changes
  useEffect(() => {
    const handleOnline = () => {
      setIsOnlineState(true)
      if (offlineQueue) {
        offlineQueue.onNetworkRestore()
      }
      if (!isOnlineState) {
        showMessage("You're back online! Syncing your information...", 'info')
      }
    }

    const handleOffline = () => {
      setIsOnlineState(false)
      showMessage("You're offline right now, but we'll sync everything when you're back online", 'warning')
    }

    if (typeof window !== 'undefined') {
      window.addEventListener('online', handleOnline)
      window.addEventListener('offline', handleOffline)

      return () => {
        window.removeEventListener('online', handleOnline)
        window.removeEventListener('offline', handleOffline)
      }
    }
  }, [isOnlineState, offlineQueue])

  // Auto-hide error messages
  useEffect(() => {
    if (error.isVisible && autoHide) {
      const timer = setTimeout(() => {
        hideError()
      }, autoHideDelay)

      return () => clearTimeout(timer)
    }
  }, [error.isVisible, autoHide, autoHideDelay])

  const showError = useCallback((errorInput: Error | string | unknown) => {
    const message = getCalmingErrorMessage(errorInput, { 
      context,
      includeRetry: true,
      includeSupport: false
    })
    
    setError({
      message,
      isVisible: true,
      type: 'error'
    })
  }, [context])

  const showMessage = useCallback((message: string, type: 'error' | 'warning' | 'info' = 'info') => {
    setError({
      message,
      isVisible: true,
      type
    })
  }, [])

  const hideError = useCallback(() => {
    setError(prev => ({ ...prev, isVisible: false }))
    // Clear message after animation completes
    setTimeout(() => {
      setError(prev => ({ ...prev, message: null }))
    }, 300)
  }, [])

  const clearError = useCallback(() => {
    setError({
      message: null,
      isVisible: false,
      type: 'error'
    })
  }, [])

  /**
   * Handle async operations with automatic error handling
   */
  const handleAsync = useCallback(async <T>(
    operation: () => Promise<T>,
    options: {
      onSuccess?: (result: T) => void
      onError?: (error: Error) => void
      showSuccessMessage?: string
      optimisticUpdate?: () => void
      rollbackUpdate?: () => void
    } = {}
  ): Promise<T | null> => {
    const { onSuccess, onError, showSuccessMessage, optimisticUpdate, rollbackUpdate } = options

    try {
      // Clear any existing errors
      clearError()

      // Apply optimistic update if enabled
      if (enableOptimisticUI && optimisticUpdate) {
        optimisticUpdate()
      }

      // Check if offline and queue operation if needed
      if (!isOnlineState && offlineQueue) {
        offlineQueue.add(operation)
        showMessage("Added to queue - we'll sync when you're back online", 'info')
        return null
      }

      const result = await operation()

      // Show success message if provided
      if (showSuccessMessage) {
        showMessage(showSuccessMessage, 'info')
      }

      // Call success callback
      if (onSuccess) {
        onSuccess(result)
      }

      return result
    } catch (error) {
      // Rollback optimistic update if it failed
      if (enableOptimisticUI && rollbackUpdate) {
        rollbackUpdate()
      }

      // Show calming error message
      showError(error)

      // Call error callback
      if (onError && error instanceof Error) {
        onError(error)
      }

      return null
    }
  }, [context, isOnlineState, offlineQueue, enableOptimisticUI, showError, showMessage, clearError])

  /**
   * Handle form submissions with validation and error handling
   */
  const handleFormSubmit = useCallback(async <T>(
    submitFn: () => Promise<T>,
    options: {
      onSuccess?: (result: T) => void
      successMessage?: string
      validateFn?: () => boolean | string
    } = {}
  ): Promise<boolean> => {
    const { onSuccess, successMessage, validateFn } = options

    // Run validation if provided
    if (validateFn) {
      const validationResult = validateFn()
      if (validationResult !== true) {
        const errorMessage = typeof validationResult === 'string' 
          ? validationResult 
          : "Let's double-check that information"
        showError(errorMessage)
        return false
      }
    }

    const result = await handleAsync(submitFn, {
      onSuccess,
      showSuccessMessage: successMessage
    })

    return result !== null
  }, [handleAsync, showError])

  /**
   * Create an optimistic operation handler
   */
  const createOptimisticOperation = useCallback(<T>(initialState: T) => {
    if (!enableOptimisticUI) {
      throw new Error('Optimistic UI is not enabled')
    }
    return new OptimisticOperation(initialState)
  }, [enableOptimisticUI])

  return {
    error,
    isOnline: isOnlineState,
    showError,
    showMessage,
    hideError,
    clearError,
    handleAsync,
    handleFormSubmit,
    createOptimisticOperation: enableOptimisticUI ? createOptimisticOperation : undefined
  }
}

/**
 * Hook specifically for API calls with built-in retry logic
 */
export function useApiCall() {
  const { handleAsync, showError } = useErrorHandling({ context: 'general' })

  const apiCall = useCallback(async <T>(
    url: string,
    options: RequestInit = {},
    retries: number = 2
  ): Promise<T | null> => {
    return handleAsync(async () => {
      let lastError: Error

      for (let attempt = 0; attempt <= retries; attempt++) {
        try {
          const response = await fetch(url, {
            ...options,
            headers: {
              'Content-Type': 'application/json',
              ...options.headers
            }
          })

          if (!response.ok) {
            const errorData = await response.json().catch(() => ({}))
            throw new Error(errorData.error || `Request failed with status ${response.status}`)
          }

          return await response.json()
        } catch (error) {
          lastError = error instanceof Error ? error : new Error(String(error))
          
          if (attempt < retries) {
            // Wait before retry with exponential backoff
            const delay = Math.pow(2, attempt) * 1000 + Math.random() * 1000
            await new Promise(resolve => setTimeout(resolve, delay))
          }
        }
      }

      throw lastError!
    })
  }, [handleAsync])

  return { apiCall, showError }
}