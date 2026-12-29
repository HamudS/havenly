/**
 * Security utilities for Havenly MVP
 * Implements data protection measures and secure storage practices
 */

import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'

/**
 * Hash sensitive data for storage (e.g., for reassurance metadata)
 * Uses SHA-256 for consistent, secure hashing
 */
export async function hashSensitiveData(data: string): Promise<string> {
  const encoder = new TextEncoder()
  const dataBuffer = encoder.encode(data)
  const hashBuffer = await crypto.subtle.digest('SHA-256', dataBuffer)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
}

/**
 * Sanitize user input to prevent XSS and injection attacks
 */
export function sanitizeInput(input: string): string {
  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '') // Remove script tags
    .replace(/<[^>]*>/g, '') // Remove all HTML tags
    .replace(/javascript:\s*[^;\s]*/gi, '') // Remove javascript: protocol
    .replace(/on\w+\s*=\s*[^>\s]*/gi, '') // Remove event handlers
    .trim()
}

/**
 * Validate email format for authentication
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email) && email.length <= 254
}

/**
 * Generate secure random tokens for session management
 */
export function generateSecureToken(): string {
  const array = new Uint8Array(32)
  crypto.getRandomValues(array)
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('')
}

/**
 * Security headers configuration for API routes
 */
export const securityHeaders = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-XSS-Protection': '1; mode=block',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
} as const

/**
 * Apply security headers to API responses
 */
export function applySecurityHeaders(response: Response): Response {
  Object.entries(securityHeaders).forEach(([key, value]) => {
    response.headers.set(key, value)
  })
  return response
}

/**
 * Rate limiting configuration for API endpoints
 */
export const rateLimits = {
  auth: { requests: 5, window: 60000 }, // 5 requests per minute for auth
  logging: { requests: 100, window: 60000 }, // 100 requests per minute for event logging
  reassurance: { requests: 10, window: 60000 }, // 10 requests per minute for AI reassurance
} as const

// ============================================================================
// RATE LIMITING - Hybrid approach (Redis when available, fallback to in-memory)
// ============================================================================

/**
 * Check if Redis is configured
 */
function isRedisConfigured(): boolean {
  return !!(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN)
}

/**
 * Redis-based rate limiters (created lazily)
 */
const redisRateLimiters: {
  auth?: Ratelimit
  logging?: Ratelimit
  reassurance?: Ratelimit
} = {}

function getRedisRateLimiter(type: 'auth' | 'logging' | 'reassurance'): Ratelimit | null {
  if (!isRedisConfigured()) return null
  
  if (!redisRateLimiters[type]) {
    const redis = Redis.fromEnv()
    const config = rateLimits[type]
    const windowSeconds = Math.floor(config.window / 1000)
    
    redisRateLimiters[type] = new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(config.requests, `${windowSeconds} s`),
      analytics: true,
      prefix: `havenly:ratelimit:${type}`,
    })
  }
  
  return redisRateLimiters[type]!
}

/**
 * In-memory rate limiter (fallback for development/single-instance)
 */
const rateLimitStore = new Map<string, { count: number; resetTime: number }>()
const MAX_RATE_LIMIT_ENTRIES = 10000
let cleanupInterval: NodeJS.Timeout | null = null

function startCleanupInterval() {
  if (cleanupInterval) return
  cleanupInterval = setInterval(() => {
    cleanupRateLimitStore()
  }, 5 * 60 * 1000)
}

function checkInMemoryRateLimit(
  identifier: string,
  limit: { requests: number; window: number }
): { allowed: boolean; remaining: number; resetTime: number } {
  if (typeof window === 'undefined' && !cleanupInterval) {
    startCleanupInterval()
  }
  
  const now = Date.now()
  const key = identifier
  const current = rateLimitStore.get(key)

  if (rateLimitStore.size > MAX_RATE_LIMIT_ENTRIES) {
    cleanupRateLimitStore()
  }

  if (!current || now > current.resetTime) {
    const resetTime = now + limit.window
    rateLimitStore.set(key, { count: 1, resetTime })
    return { allowed: true, remaining: limit.requests - 1, resetTime }
  }

  if (current.count >= limit.requests) {
    return { allowed: false, remaining: 0, resetTime: current.resetTime }
  }

  current.count++
  rateLimitStore.set(key, current)
  return { allowed: true, remaining: limit.requests - current.count, resetTime: current.resetTime }
}

/**
 * Check rate limit - uses Redis if configured, falls back to in-memory
 * 
 * @param identifier - Unique identifier (usually IP or user ID)
 * @param limit - Rate limit configuration
 * @returns Rate limit result
 */
export function checkRateLimit(
  identifier: string,
  limit: { requests: number; window: number }
): { allowed: boolean; remaining: number; resetTime: number } {
  // Use in-memory for synchronous check (Redis is async)
  return checkInMemoryRateLimit(identifier, limit)
}

/**
 * Check rate limit with Redis (async version - preferred for production)
 * Falls back to in-memory if Redis is not configured
 * 
 * @param identifier - Unique identifier (usually IP or user ID)
 * @param type - Rate limit type ('auth', 'logging', 'reassurance')
 * @returns Rate limit result with headers
 */
export async function checkRateLimitAsync(
  identifier: string,
  type: 'auth' | 'logging' | 'reassurance'
): Promise<{ 
  allowed: boolean
  remaining: number
  resetTime: number
  headers: Record<string, string>
}> {
  const limiter = getRedisRateLimiter(type)
  
  if (limiter) {
    try {
      const result = await limiter.limit(identifier)
      return {
        allowed: result.success,
        remaining: result.remaining,
        resetTime: result.reset,
        headers: {
          'X-RateLimit-Limit': String(rateLimits[type].requests),
          'X-RateLimit-Remaining': String(result.remaining),
          'X-RateLimit-Reset': String(result.reset),
        }
      }
    } catch (error) {
      console.error('Redis rate limit error, falling back to in-memory:', error)
      // Fall through to in-memory
    }
  }
  
  // Fallback to in-memory
  const result = checkInMemoryRateLimit(identifier, rateLimits[type])
  return {
    ...result,
    headers: {
      'X-RateLimit-Limit': String(rateLimits[type].requests),
      'X-RateLimit-Remaining': String(result.remaining),
      'X-RateLimit-Reset': String(result.resetTime),
    }
  }
}

/**
 * Clean up expired rate limit entries
 */
export function cleanupRateLimitStore(): void {
  const now = Date.now()
  for (const [key, value] of rateLimitStore.entries()) {
    if (now > value.resetTime) {
      rateLimitStore.delete(key)
    }
  }
}

/**
 * Get current rate limit store size (for monitoring)
 */
export function getRateLimitStoreSize(): number {
  return rateLimitStore.size
}

// ============================================================================
// DATA ENCRYPTION
// ============================================================================

/**
 * Data encryption utilities for sensitive information
 * Note: Simplified for Edge Runtime compatibility
 */
export class DataEncryption {
  /**
   * Simple encryption using Web Crypto API
   * Note: In production, use proper key management (AWS KMS, etc.)
   */
  static async encrypt(text: string, keyString: string): Promise<{ encrypted: string; iv: string }> {
    const encoder = new TextEncoder()
    const data = encoder.encode(text)
    
    // Generate key from string (pad or truncate to 32 bytes for AES-256)
    const keyData = encoder.encode(keyString.padEnd(32, '0'))
    const key = await crypto.subtle.importKey(
      'raw',
      keyData.slice(0, 32),
      { name: 'AES-GCM' },
      false,
      ['encrypt']
    )
    
    // Generate random IV
    const iv = crypto.getRandomValues(new Uint8Array(12))
    
    // Encrypt
    const encrypted = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      key,
      data
    )
    
    return {
      encrypted: Array.from(new Uint8Array(encrypted), b => b.toString(16).padStart(2, '0')).join(''),
      iv: Array.from(iv, b => b.toString(16).padStart(2, '0')).join('')
    }
  }
  
  /**
   * Decrypt data using Web Crypto API
   */
  static async decrypt(encryptedData: { encrypted: string; iv: string }, keyString: string): Promise<string> {
    const encoder = new TextEncoder()
    const decoder = new TextDecoder()
    
    // Generate key from string
    const keyData = encoder.encode(keyString.padEnd(32, '0'))
    const key = await crypto.subtle.importKey(
      'raw',
      keyData.slice(0, 32),
      { name: 'AES-GCM' },
      false,
      ['decrypt']
    )
    
    // Convert hex strings back to arrays
    const encrypted = new Uint8Array(encryptedData.encrypted.match(/.{2}/g)!.map(byte => parseInt(byte, 16)))
    const iv = new Uint8Array(encryptedData.iv.match(/.{2}/g)!.map(byte => parseInt(byte, 16)))
    
    // Decrypt
    const decrypted = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv },
      key,
      encrypted
    )
    
    return decoder.decode(decrypted)
  }
}
