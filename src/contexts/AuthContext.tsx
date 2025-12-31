"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
} from "react";
import { User, Session, AuthChangeEvent } from "@supabase/supabase-js";
import { authService, AuthResult } from "@/lib/auth";

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signInWithMagicLink: (email: string) => Promise<AuthResult>;
  signInWithGoogle: () => Promise<AuthResult>;
  signOut: () => Promise<AuthResult>;
  refreshSession: () => Promise<Session | null>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Session refresh interval (45 minutes - tokens expire after 1 hour)
const REFRESH_INTERVAL = 45 * 60 * 1000;

// Visibility change debounce (prevent rapid refreshes)
const VISIBILITY_DEBOUNCE = 5000;

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [initialized, setInitialized] = useState(false);
  
  const refreshTimerRef = useRef<NodeJS.Timeout | null>(null);
  const lastRefreshRef = useRef<number>(0);
  const isRefreshingRef = useRef<boolean>(false);

  /**
   * Refresh the session with debouncing to prevent rapid refreshes
   */
  const refreshSession = useCallback(async (): Promise<Session | null> => {
    // Prevent concurrent refreshes
    if (isRefreshingRef.current) {
      return null;
    }

    // Debounce rapid refresh attempts
    const now = Date.now();
    if (now - lastRefreshRef.current < VISIBILITY_DEBOUNCE) {
      return null;
    }

    isRefreshingRef.current = true;
    lastRefreshRef.current = now;

    try {
      const refreshedSession = await authService.refreshSession();
      
      if (refreshedSession) {
        setSession(refreshedSession);
        setUser(refreshedSession.user);
      }
      
      return refreshedSession;
    } catch (error) {
      console.error("Session refresh failed:", error);
      return null;
    } finally {
      isRefreshingRef.current = false;
    }
  }, []);

  /**
   * Start automatic session refresh timer
   */
  const startAutoRefresh = useCallback(() => {
    // Clear any existing timer first
    if (refreshTimerRef.current) {
      clearInterval(refreshTimerRef.current);
      refreshTimerRef.current = null;
    }

    // Set up new refresh timer
    refreshTimerRef.current = setInterval(() => {
      refreshSession();
    }, REFRESH_INTERVAL);
  }, [refreshSession]);

  /**
   * Stop automatic session refresh
   */
  const stopAutoRefresh = useCallback(() => {
    if (refreshTimerRef.current) {
      clearInterval(refreshTimerRef.current);
      refreshTimerRef.current = null;
    }
  }, []);

  /**
   * Handle visibility change (tab focus/blur)
   */
  useEffect(() => {
    if (!session) return;

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        refreshSession();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [session, refreshSession]);

  /**
   * Initialize auth state and set up listeners - runs only once
   */
  useEffect(() => {
    if (initialized) return;
    
    let mounted = true;

    const initializeAuth = async () => {
      try {
        // Get initial session
        const initialSession = await authService.getSession();
        
        if (!mounted) return;

        if (initialSession) {
          setSession(initialSession);
          setUser(initialSession.user);
          console.log("✅ Initial session loaded:", initialSession.user.email);
        } else {
          setSession(null);
          setUser(null);
        }
      } catch (error) {
        console.error("Auth initialization error:", error);
        if (mounted) {
          setSession(null);
          setUser(null);
        }
      } finally {
        if (mounted) {
          setLoading(false);
          setInitialized(true);
        }
      }
    };

    initializeAuth();

    // Set up auth state change listener
    const { data: { subscription } } = authService.onAuthStateChange(
      async (event: AuthChangeEvent, newSession: Session | null) => {
        if (!mounted) return;

        console.log("🔔 Auth state changed:", event);

        switch (event) {
          case "SIGNED_IN":
          case "TOKEN_REFRESHED":
            if (newSession) {
              setSession(newSession);
              setUser(newSession.user);
            }
            break;

          case "SIGNED_OUT":
            setSession(null);
            setUser(null);
            break;

          case "USER_UPDATED":
            if (newSession) {
              setSession(newSession);
              setUser(newSession.user);
            }
            break;

          case "INITIAL_SESSION":
            if (newSession) {
              setSession(newSession);
              setUser(newSession.user);
            }
            break;

          default:
            if (newSession) {
              setSession(newSession);
              setUser(newSession.user);
            }
        }

        setLoading(false);
      }
    );

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [initialized]);

  /**
   * Manage auto-refresh based on session state
   */
  useEffect(() => {
    if (session) {
      startAutoRefresh();
    } else {
      stopAutoRefresh();
    }

    return () => {
      stopAutoRefresh();
    };
  }, [session, startAutoRefresh, stopAutoRefresh]);

  /**
   * Sign in with magic link
   */
  const signInWithMagicLink = useCallback(async (email: string): Promise<AuthResult> => {
    return authService.signInWithMagicLink(email);
  }, []);

  /**
   * Sign in with Google
   */
  const signInWithGoogle = useCallback(async (): Promise<AuthResult> => {
    return authService.signInWithGoogle();
  }, []);

  /**
   * Sign out
   */
  const signOut = useCallback(async (): Promise<AuthResult> => {
    stopAutoRefresh();
    const result = await authService.signOut();
    
    if (result.success) {
      setUser(null);
      setSession(null);
    }
    
    return result;
  }, [stopAutoRefresh]);

  const value: AuthContextType = {
    user,
    session,
    loading,
    signInWithMagicLink,
    signInWithGoogle,
    signOut,
    refreshSession,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
