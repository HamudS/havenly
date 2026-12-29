import { createSupabaseClient } from './supabase'
import { DEMO_MODE } from './demo/config'
import { DEMO_USER, resetDemo } from './demo/api'
import type { User, AuthChangeEvent, Session, AuthError } from '@supabase/supabase-js'

// Every demo visitor is already signed in, as nobody in particular.
const DEMO_SESSION = { user: DEMO_USER } as unknown as Session

export interface AuthState {
  user: User | null
  loading: boolean
}

export interface AuthResult {
  success: boolean
  error?: string
}

/**
 * Authentication service
 */
class AuthService {
  /**
   * Sign in with magic link (passwordless email)
   * Uses a custom verify page to handle the token directly
   */
  async signInWithMagicLink(email: string): Promise<AuthResult> {
    try {
      const supabase = createSupabaseClient()
      
      const { error } = await supabase.auth.signInWithOtp({
        email: email.trim().toLowerCase(),
        options: {
          // Redirect to our verify page which will handle the token
          emailRedirectTo: `${window.location.origin}/auth/verify`,
          shouldCreateUser: true,
        },
      })

      if (error) {
        console.error('Magic link error:', error)
        return { success: false, error: this.getErrorMessage(error) }
      }

      return { success: true }
    } catch (error) {
      console.error('Magic link exception:', error)
      return { success: false, error: 'Unable to send magic link. Please try again.' }
    }
  }

  /**
   * Sign in with Google OAuth
   */
  async signInWithGoogle(): Promise<AuthResult> {
    try {
      const supabase = createSupabaseClient()
      
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/confirm`,
        },
      })

      if (error) {
        console.error('Google sign-in error:', error)
        return { success: false, error: this.getErrorMessage(error) }
      }

      return { success: true }
    } catch (error) {
      console.error('Google sign-in exception:', error)
      return { success: false, error: 'Unable to sign in with Google. Please try again.' }
    }
  }

  /**
   * Sign out the current user
   */
  async signOut(): Promise<AuthResult> {
    if (DEMO_MODE) {
      resetDemo()
      window.location.assign('/')
      return new Promise(() => {}) // the page is on its way out
    }

    try {
      const supabase = createSupabaseClient()
      const { error } = await supabase.auth.signOut({ scope: 'local' })
      
      if (error) {
        console.error('Sign out error:', error)
        return { success: false, error: this.getErrorMessage(error) }
      }

      return { success: true }
    } catch (error) {
      console.error('Sign out exception:', error)
      return { success: false, error: 'Unable to sign out. Please try again.' }
    }
  }

  /**
   * Get the current user
   */
  async getUser(): Promise<User | null> {
    if (DEMO_MODE) return DEMO_SESSION.user

    try {
      const supabase = createSupabaseClient()
      const { data: { user }, error } = await supabase.auth.getUser()
      
      if (error) {
        if (!error.message.includes('Auth session missing')) {
          console.error('Get user error:', error)
        }
        return null
      }
      
      return user
    } catch (error) {
      console.error('Get user exception:', error)
      return null
    }
  }

  /**
   * Get the current session
   */
  async getSession(): Promise<Session | null> {
    if (DEMO_MODE) return DEMO_SESSION

    try {
      const supabase = createSupabaseClient()
      const { data: { session }, error } = await supabase.auth.getSession()
      
      if (error) {
        console.error('Get session error:', error)
        return null
      }
      
      return session
    } catch (error) {
      console.error('Get session exception:', error)
      return null
    }
  }

  /**
   * Refresh the current session
   */
  async refreshSession(): Promise<Session | null> {
    if (DEMO_MODE) return DEMO_SESSION

    try {
      const supabase = createSupabaseClient()
      const { data: { session }, error } = await supabase.auth.refreshSession()
      
      if (error) {
        console.error('Refresh session error:', error)
        return null
      }
      
      return session
    } catch (error) {
      console.error('Refresh session exception:', error)
      return null
    }
  }

  /**
   * Listen for authentication state changes
   */
  onAuthStateChange(callback: (event: AuthChangeEvent, session: Session | null) => void) {
    if (DEMO_MODE) return { data: { subscription: { unsubscribe() {} } } }

    const supabase = createSupabaseClient()
    return supabase.auth.onAuthStateChange(callback)
  }

  /**
   * Convert Supabase auth errors to user-friendly messages
   */
  private getErrorMessage(error: AuthError): string {
    const errorMessages: Record<string, string> = {
      'Invalid login credentials': 'Invalid email or password.',
      'Email not confirmed': 'Please check your email to confirm your account.',
      'User already registered': 'An account with this email already exists.',
      'Invalid email': 'Please enter a valid email address.',
      'Signup disabled': 'New registrations are currently disabled.',
      'Email rate limit exceeded': 'Too many requests. Please wait a moment and try again.',
      'User not found': 'No account found with this email.',
    }

    for (const [key, message] of Object.entries(errorMessages)) {
      if (error.message.includes(key)) {
        return message
      }
    }

    return error.message || 'An unexpected error occurred. Please try again.'
  }
}

export const authService = new AuthService()
