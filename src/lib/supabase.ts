import { createBrowserClient } from '@supabase/ssr'
import type { Database } from '@/types/database.types'
import { DEMO_MODE } from './demo/config'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

// Singleton instance to ensure PKCE code verifier is preserved
let supabaseInstance: ReturnType<typeof createBrowserClient<Database>> | null = null

/**
 * Create or return existing Supabase browser client
 * Using singleton pattern to ensure PKCE code verifier persists
 */
export function createSupabaseClient() {
  if (typeof window === 'undefined') {
    // Server-side: create new instance each time
    return createBrowserClient<Database>(supabaseUrl, supabaseAnonKey)
  }
  
  if (!supabaseInstance) {
    supabaseInstance = createBrowserClient<Database>(supabaseUrl, supabaseAnonKey)
  }
  
  return supabaseInstance
}

// Export singleton for convenience
export const supabase = typeof window !== 'undefined' && !DEMO_MODE ? createSupabaseClient() : null!

// Export type for use in components
export type SupabaseClient = ReturnType<typeof createSupabaseClient>
