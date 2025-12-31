import { createSupabaseServerClient } from './supabase-server'
import { redirect } from 'next/navigation'

/**
 * Get the authenticated user from the server
 * Uses getUser() which validates the JWT with Supabase Auth server
 * This is more secure than getSession() which only reads from cookies
 */
export async function getServerUser() {
  const supabase = await createSupabaseServerClient()
  
  try {
    const { data: { user }, error } = await supabase.auth.getUser()
    
    if (error) {
      // Don't log auth errors as they're expected for unauthenticated users
      if (error.message !== 'Auth session missing!') {
        console.error('Error getting server user:', error)
      }
      return null
    }
    
    return user
  } catch (error) {
    console.error('Server user error:', error)
    return null
  }
}

/**
 * Get the current session (for cases where you need session data)
 * Note: For authentication checks, prefer getServerUser() which validates with auth server
 */
export async function getServerSession() {
  const supabase = await createSupabaseServerClient()
  
  try {
    const { data: { session }, error } = await supabase.auth.getSession()
    
    if (error) {
      console.error('Error getting server session:', error)
      return null
    }
    
    return session
  } catch (error) {
    console.error('Server session error:', error)
    return null
  }
}

export async function requireAuth(redirectTo: string = '/auth') {
  const user = await getServerUser()
  
  if (!user) {
    redirect(redirectTo)
  }
  
  return user
}

export async function requireNoAuth(redirectTo: string = '/dashboard') {
  const user = await getServerUser()
  
  if (user) {
    redirect(redirectTo)
  }
}