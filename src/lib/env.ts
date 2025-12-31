/**
 * Environment variable validation
 * Ensures all required environment variables are present at startup
 * 
 * This file should be imported early in the application lifecycle
 * to fail fast if configuration is missing.
 */

import { z } from 'zod'

// Schema for server-side environment variables
const serverEnvSchema = z.object({
  // Supabase
  NEXT_PUBLIC_SUPABASE_URL: z.string().url('Invalid Supabase URL'),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1, 'Supabase anon key is required'),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1, 'Supabase service role key is required'),
  
  // AI Provider (at least one required)
  OPENROUTER_API_KEY: z.string().optional(),
  GEMINI_API_KEY: z.string().optional(),
  
  // App configuration
  NEXT_PUBLIC_APP_URL: z.string().url().optional().default('http://localhost:3000'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  
  // Analytics (optional)
  NEXT_PUBLIC_ANALYTICS_ENABLED: z.string().optional().default('false'),
  ANALYTICS_ENCRYPTION_KEY: z.string().optional(),
  
  // Rate limiting
  RATE_LIMIT_ENABLED: z.string().optional().default('true'),
})

// Schema for client-side environment variables (NEXT_PUBLIC_ only)
const clientEnvSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url('Invalid Supabase URL'),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1, 'Supabase anon key is required'),
  NEXT_PUBLIC_APP_URL: z.string().url().optional(),
  NEXT_PUBLIC_ANALYTICS_ENABLED: z.string().optional(),
})

// Type definitions
export type ServerEnv = z.infer<typeof serverEnvSchema>
export type ClientEnv = z.infer<typeof clientEnvSchema>

/**
 * Validate server environment variables
 * Call this in API routes or server components
 */
export function validateServerEnv(): ServerEnv {
  const result = serverEnvSchema.safeParse(process.env)
  
  if (!result.success) {
    const errors = result.error.issues.map(issue => 
      `  - ${issue.path.join('.')}: ${issue.message}`
    ).join('\n')
    
    console.error('❌ Invalid server environment variables:\n' + errors)
    
    // In production, throw to prevent startup with invalid config
    if (process.env.NODE_ENV === 'production') {
      throw new Error('Invalid server environment configuration')
    }
  }
  
  // Validate that at least one AI provider is configured
  const env = result.data || process.env as unknown as ServerEnv
  if (!env.OPENROUTER_API_KEY && !env.GEMINI_API_KEY) {
    console.warn('⚠️ No AI provider configured (OPENROUTER_API_KEY or GEMINI_API_KEY)')
  }
  
  return env
}

/**
 * Validate client environment variables
 * Safe to call from client components
 */
export function validateClientEnv(): ClientEnv {
  const clientEnv = {
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
    NEXT_PUBLIC_ANALYTICS_ENABLED: process.env.NEXT_PUBLIC_ANALYTICS_ENABLED,
  }
  
  const result = clientEnvSchema.safeParse(clientEnv)
  
  if (!result.success) {
    console.error('❌ Invalid client environment variables')
  }
  
  return result.data || clientEnv as ClientEnv
}

/**
 * Get validated server environment (cached)
 */
let cachedServerEnv: ServerEnv | null = null

export function getServerEnv(): ServerEnv {
  if (!cachedServerEnv) {
    cachedServerEnv = validateServerEnv()
  }
  return cachedServerEnv
}

/**
 * Check if a feature is enabled
 */
export function isFeatureEnabled(feature: 'analytics' | 'rateLimit'): boolean {
  switch (feature) {
    case 'analytics':
      return process.env.NEXT_PUBLIC_ANALYTICS_ENABLED === 'true'
    case 'rateLimit':
      return process.env.RATE_LIMIT_ENABLED !== 'false'
    default:
      return false
  }
}

/**
 * Get the current environment
 */
export function getEnvironment(): 'development' | 'production' | 'test' {
  return (process.env.NODE_ENV as 'development' | 'production' | 'test') || 'development'
}

/**
 * Check if running in production
 */
export function isProduction(): boolean {
  return process.env.NODE_ENV === 'production'
}

/**
 * Check if running in development
 */
export function isDevelopment(): boolean {
  return process.env.NODE_ENV === 'development'
}
