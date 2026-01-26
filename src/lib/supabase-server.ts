import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { createClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'
import type { Database } from '@/types/database.types'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

/**
 * Create Supabase client for Server Components
 * This client can read cookies but not write them
 */
export async function createSupabaseServerClient() {
  const cookieStore = await cookies()
  
  return createServerClient<Database>(supabaseUrl, supabaseAnonKey, {
    cookies: {
      get(name: string) {
        return cookieStore.get(name)?.value
      },
    },
  })
}

/**
 * Create Supabase client for Server Actions and Route Handlers
 * This client can both read and write cookies
 */
export async function createSupabaseServerActionClient() {
  const cookieStore = await cookies()
  
  return createServerClient<Database>(supabaseUrl, supabaseAnonKey, {
    cookies: {
      get(name: string) {
        return cookieStore.get(name)?.value
      },
      set(name: string, value: string, options: CookieOptions) {
        try {
          cookieStore.set({ name, value, ...options })
        } catch (error) {
          // Handle cookie setting errors in Server Components
          console.warn('Cookie set error (expected in Server Components):', error)
        }
      },
      remove(name: string, options: CookieOptions) {
        try {
          cookieStore.set({ name, value: '', ...options })
        } catch (error) {
          // Handle cookie removal errors in Server Components
          console.warn('Cookie remove error (expected in Server Components):', error)
        }
      },
    },
  })
}

/**
 * Create Supabase admin client with service role key
 * This client bypasses RLS - use only for admin operations
 * WARNING: Never expose this client to the browser
 */
export function createSupabaseAdminClient() {
  return createClient<Database>(supabaseUrl, supabaseServiceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  })
}

// Export types for use in server components
export type SupabaseServerClient = Awaited<ReturnType<typeof createSupabaseServerClient>>
export type SupabaseServerActionClient = Awaited<ReturnType<typeof createSupabaseServerActionClient>>
export type SupabaseAdminClient = ReturnType<typeof createSupabaseAdminClient>
