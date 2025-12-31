/**
 * Centralized error handling utilities for Havenly
 * Provides calming, anxiety-reducing error messages and handling patterns
 */

import { NextResponse } from 'next/server'

/**
 * Standardized error codes for programmatic handling
 */
export const ERROR_CODES = {
  // Authentication (1xxx)
  AUTH_REQUIRED: 'AUTH_1001',
  AUTH_EXPIRED: 'AUTH_1002',
  AUTH_INVALID: 'AUTH_1003',
  MAGIC_LINK_FAILED: 'AUTH_1004',
  VERIFICATION_FAILED: 'AUTH_1005',
  
  // Baby/Profile (2xxx)
  BABY_SETUP_REQUIRED: 'BABY_2001',
  BABY_NOT_FOUND: 'BABY_2002',
  INVALID_BIRTH_DATE: 'BABY_2003',
  BABY_PROFILE_FAILED: 'BABY_2004',
  
  // Events (3xxx)
  EVENT_LOG_FAILED: 'EVENT_3001',
  NAP_ALREADY_ACTIVE: 'EVENT_3002',
  NO_ACTIVE_NAP: 'EVENT_3003',
  INVALID_EVENT_TYPE: 'EVENT_3004',
  
  // AI/Reassurance (4xxx)
  AI_UNAVAILABLE: 'AI_4001',
  AI_TIMEOUT: 'AI_4002',
  REASSURANCE_FAILED: 'AI_4003',
  AI_RATE_LIMITED: 'AI_4004',
  
  // Validation (5xxx)
  INVALID_DATA: 'VALIDATION_5001',
  MISSING_REQUIRED: 'VALIDATION_5002',
  VALIDATION_FAILED: 'VALIDATION_5003',
  INVALID_FORMAT: 'VALIDATION_5004',
  
  // Network (6xxx)
  NETWORK_ERROR: 'NETWORK_6001',
  CONNECTION_TIMEOUT: 'NETWORK_6002',
  OFFLINE: 'NETWORK_6003',
  
  // Server (7xxx)
  SERVER_ERROR: 'SERVER_7001',
  SERVICE_UNAVAILABLE: 'SERVER_7002',
  RATE_LIMITED: 'SERVER_7003',
  DATABASE_ERROR: 'SERVER_7004',
  
  // General (9xxx)
  UNKNOWN_ERROR: 'GENERAL_9001',
} as const

export type ErrorCode = typeof ERROR_CODES[keyof typeof ERROR_CODES]

export interface ErrorResponse {
  success: false
  error: string
  code: ErrorCode
  details?: Record<string, unknown>
  retryable?: boolean
  retryAfter?: number // seconds
}

export interface SuccessResponse<T = unknown> {
  success: true
  data: T
}

export type ApiResponse<T = unknown> = SuccessResponse<T> | ErrorResponse

export interface CalmingErrorOptions {
  context?: 'auth' | 'baby-setup' | 'event-logging' | 'ai-reassurance' | 'general'
  includeRetry?: boolean
  includeSupport?: boolean
}

/**
 * Error categories with calming messages
 */
export const ERROR_MESSAGES = {
  // Network and connectivity errors
  NETWORK_ERROR: "Taking a moment to sync... your information is safe",
  CONNECTION_TIMEOUT: "Taking a little longer than usual... we'll keep trying",
  OFFLINE: "You're offline right now, but we'll sync everything when you're back online",
  
  // Authentication errors
  AUTH_REQUIRED: "Let's get you signed in to continue",
  AUTH_EXPIRED: "Your session has expired. Let's sign you in again",
  MAGIC_LINK_FAILED: "Let's try that email link again",
  VERIFICATION_FAILED: "Unable to verify your email. Let's send you a fresh link",
  
  // Baby setup errors
  BABY_SETUP_REQUIRED: "Let's finish setting up your baby's profile first",
  INVALID_BIRTH_DATE: "Birth date helps us give you the best support",
  BABY_PROFILE_FAILED: "Having trouble saving your baby's information. Let's try again",
  
  // Event logging errors
  EVENT_LOG_FAILED: "Having trouble logging that activity. Your information is safe, let's try again",
  NAP_ALREADY_ACTIVE: "A nap is already in progress. You can end the current nap or continue tracking",
  NO_ACTIVE_NAP: "No active nap to end right now",
  
  // AI and reassurance errors
  AI_UNAVAILABLE: "Taking a moment to gather thoughts... you're doing great",
  AI_TIMEOUT: "Our reassurance system is taking a little break. Here's what we know: you're doing wonderfully",
  REASSURANCE_FAILED: "Having trouble generating your reassurance right now, but remember - you're doing everything right",
  
  // Data and validation errors
  INVALID_DATA: "Let's double-check that information",
  MISSING_REQUIRED: "We need just a bit more information to help you",
  VALIDATION_FAILED: "Let's make sure everything looks right",
  
  // Server and system errors
  SERVER_ERROR: "Something went wrong on our end. Your information is safe, please try again",
  SERVICE_UNAVAILABLE: "Our system is taking a short rest. Please try again in a moment",
  RATE_LIMITED: "Taking a moment to catch up... please try again shortly",
  
  // General fallback
  UNKNOWN_ERROR: "Something unexpected happened, but your information is safe. Let's try again"
}

/**
 * Get a calming error message based on error type and context
 */
export function getCalmingErrorMessage(
  error: Error | string | unknown,
  options: CalmingErrorOptions = {}
): string {
  const { context = 'general', includeRetry = false, includeSupport = false } = options
  
  let baseMessage: string = ERROR_MESSAGES.UNKNOWN_ERROR
  
  if (typeof error === 'string') {
    // Check if it's a known error message
    const errorKey = Object.keys(ERROR_MESSAGES).find(key => 
      error.toLowerCase().includes(key.toLowerCase().replace('_', ' '))
    )
    if (errorKey) {
      baseMessage = ERROR_MESSAGES[errorKey as keyof typeof ERROR_MESSAGES]
    }
  } else if (error instanceof Error) {
    const message = error.message.toLowerCase()
    
    // Network errors
    if (message.includes('network') || message.includes('fetch')) {
      baseMessage = ERROR_MESSAGES.NETWORK_ERROR
    } else if (message.includes('timeout')) {
      baseMessage = ERROR_MESSAGES.CONNECTION_TIMEOUT
    } else if (message.includes('offline')) {
      baseMessage = ERROR_MESSAGES.OFFLINE
    }
    // Auth errors
    else if (message.includes('auth') || message.includes('unauthorized')) {
      baseMessage = ERROR_MESSAGES.AUTH_REQUIRED
    } else if (message.includes('expired') || message.includes('token')) {
      baseMessage = ERROR_MESSAGES.AUTH_EXPIRED
    } else if (message.includes('magic link') || message.includes('verification')) {
      baseMessage = ERROR_MESSAGES.MAGIC_LINK_FAILED
    }
    // Baby setup errors
    else if (message.includes('baby') && message.includes('setup')) {
      baseMessage = ERROR_MESSAGES.BABY_SETUP_REQUIRED
    } else if (message.includes('birth date') || message.includes('birthdate')) {
      baseMessage = ERROR_MESSAGES.INVALID_BIRTH_DATE
    }
    // Event logging errors
    else if (message.includes('nap') && message.includes('active')) {
      baseMessage = ERROR_MESSAGES.NAP_ALREADY_ACTIVE
    } else if (message.includes('event') || message.includes('log')) {
      baseMessage = ERROR_MESSAGES.EVENT_LOG_FAILED
    }
    // AI errors
    else if (message.includes('ai') || message.includes('openai') || message.includes('reassurance')) {
      baseMessage = ERROR_MESSAGES.AI_UNAVAILABLE
    }
    // Validation errors
    else if (message.includes('validation') || message.includes('invalid')) {
      baseMessage = ERROR_MESSAGES.INVALID_DATA
    }
    // Server errors
    else if (message.includes('server') || message.includes('500')) {
      baseMessage = ERROR_MESSAGES.SERVER_ERROR
    } else if (message.includes('service') || message.includes('unavailable')) {
      baseMessage = ERROR_MESSAGES.SERVICE_UNAVAILABLE
    }
  }
  
  // Add context-specific guidance
  let contextualMessage = baseMessage
  if (context === 'auth' && !baseMessage.includes('sign')) {
    contextualMessage += ". Let's get you signed in to continue"
  } else if (context === 'baby-setup' && !baseMessage.includes('baby')) {
    contextualMessage += ". We'll help you complete your baby's setup"
  } else if (context === 'event-logging' && !baseMessage.includes('activity')) {
    contextualMessage += ". Your baby's activities are important to us"
  } else if (context === 'ai-reassurance' && !baseMessage.includes('doing')) {
    contextualMessage += ". Remember, you're doing a wonderful job"
  }
  
  // Add retry guidance if requested
  if (includeRetry && !contextualMessage.includes('try again')) {
    contextualMessage += ". Please try again in a moment"
  }
  
  // Add support guidance if requested
  if (includeSupport) {
    contextualMessage += ". If this continues, we're here to help"
  }
  
  return contextualMessage
}

/**
 * Create a standardized error response for API routes
 */
export function createErrorResponse(
  error: Error | string | unknown,
  statusCode: number = 500,
  context?: CalmingErrorOptions['context'],
  code?: ErrorCode
): { response: Response; message: string; code: ErrorCode } {
  const message = getCalmingErrorMessage(error, { 
    context, 
    includeRetry: statusCode >= 500,
    includeSupport: statusCode >= 500 
  })
  
  const errorCode = code || getErrorCodeFromStatus(statusCode, context)
  const isRetryable = statusCode >= 500 || statusCode === 429
  
  const errorResponse: ErrorResponse = {
    success: false,
    error: message,
    code: errorCode,
    retryable: isRetryable,
    ...(statusCode === 429 && { retryAfter: 60 })
  }
  
  return {
    response: new Response(JSON.stringify(errorResponse), {
      status: statusCode,
      headers: { 'Content-Type': 'application/json' }
    }),
    message,
    code: errorCode
  }
}

/**
 * Create a standardized success response for API routes
 */
export function createSuccessResponse<T>(data: T, statusCode: number = 200): Response {
  const response: SuccessResponse<T> = {
    success: true,
    data
  }
  
  return new Response(JSON.stringify(response), {
    status: statusCode,
    headers: { 'Content-Type': 'application/json' }
  })
}

/**
 * Create NextResponse versions for easier use in route handlers
 */
export function createNextErrorResponse(
  error: Error | string | unknown,
  statusCode: number = 500,
  context?: CalmingErrorOptions['context'],
  code?: ErrorCode
): NextResponse {
  const message = getCalmingErrorMessage(error, { 
    context, 
    includeRetry: statusCode >= 500,
    includeSupport: statusCode >= 500 
  })
  
  const errorCode = code || getErrorCodeFromStatus(statusCode, context)
  const isRetryable = statusCode >= 500 || statusCode === 429
  
  const errorResponse: ErrorResponse = {
    success: false,
    error: message,
    code: errorCode,
    retryable: isRetryable,
    ...(statusCode === 429 && { retryAfter: 60 })
  }
  
  return NextResponse.json(errorResponse, { status: statusCode })
}

export function createNextSuccessResponse<T>(data: T, statusCode: number = 200): NextResponse {
  const response: SuccessResponse<T> = {
    success: true,
    data
  }
  
  return NextResponse.json(response, { status: statusCode })
}

/**
 * Get appropriate error code based on status and context
 */
function getErrorCodeFromStatus(statusCode: number, context?: string): ErrorCode {
  switch (statusCode) {
    case 401:
      return ERROR_CODES.AUTH_REQUIRED
    case 403:
      return ERROR_CODES.AUTH_INVALID
    case 404:
      return context === 'baby-setup' ? ERROR_CODES.BABY_NOT_FOUND : ERROR_CODES.UNKNOWN_ERROR
    case 400:
      return ERROR_CODES.VALIDATION_FAILED
    case 429:
      return ERROR_CODES.RATE_LIMITED
    case 503:
      return ERROR_CODES.SERVICE_UNAVAILABLE
    case 504:
      return ERROR_CODES.CONNECTION_TIMEOUT
    default:
      return statusCode >= 500 ? ERROR_CODES.SERVER_ERROR : ERROR_CODES.UNKNOWN_ERROR
  }
}

/**
 * Get appropriate error code for logging and debugging
 * @deprecated Use ERROR_CODES constants instead
 */
function getErrorCode(error: Error | string | unknown, statusCode: number): string {
  if (typeof error === 'string') {
    return `USER_ERROR_${statusCode}`
  } else if (error instanceof Error) {
    const name = error.name || 'Error'
    return `${name.toUpperCase()}_${statusCode}`
  }
  return `UNKNOWN_ERROR_${statusCode}`
}

/**
 * Retry logic with exponential backoff for network operations
 */
export async function withRetry<T>(
  operation: () => Promise<T>,
  maxRetries: number = 3,
  baseDelay: number = 1000
): Promise<T> {
  let lastError: Error
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await operation()
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error))
      
      if (attempt === maxRetries) {
        throw lastError
      }
      
      // Exponential backoff with jitter
      const delay = baseDelay * Math.pow(2, attempt) + Math.random() * 1000
      await new Promise(resolve => setTimeout(resolve, delay))
    }
  }
  
  throw lastError!
}

/**
 * Optimistic UI helper for handling operations with graceful fallback
 */
export class OptimisticOperation<T> {
  private originalState: T
  private rollbackFn?: () => void
  
  constructor(initialState: T) {
    this.originalState = initialState
  }
  
  /**
   * Apply optimistic update immediately
   */
  applyOptimistic(updateFn: (state: T) => T, rollback?: () => void): T {
    this.rollbackFn = rollback
    return updateFn(this.originalState)
  }
  
  /**
   * Confirm the operation succeeded
   */
  confirm(): void {
    this.rollbackFn = undefined
  }
  
  /**
   * Rollback to original state if operation failed
   */
  rollback(): T {
    if (this.rollbackFn) {
      this.rollbackFn()
    }
    return this.originalState
  }
}

/**
 * Network status detection for offline handling
 */
export function isOnline(): boolean {
  return typeof navigator !== 'undefined' ? navigator.onLine : true
}

/**
 * Queue operations for when network is restored
 */
export class OfflineQueue {
  private queue: Array<() => Promise<any>> = []
  private isProcessing = false
  
  add(operation: () => Promise<any>): void {
    this.queue.push(operation)
    if (isOnline() && !this.isProcessing) {
      this.process()
    }
  }
  
  private async process(): Promise<void> {
    if (this.isProcessing || this.queue.length === 0) return
    
    this.isProcessing = true
    
    while (this.queue.length > 0 && isOnline()) {
      const operation = this.queue.shift()!
      try {
        await operation()
      } catch (error) {
        console.error('Offline queue operation failed:', error)
        // Re-queue failed operations for retry
        this.queue.unshift(operation)
        break
      }
    }
    
    this.isProcessing = false
  }
  
  /**
   * Process queue when network is restored
   */
  onNetworkRestore(): void {
    if (!this.isProcessing) {
      this.process()
    }
  }
}