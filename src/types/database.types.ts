/**
 * Supabase Database Type Definitions
 * 
 * This file contains TypeScript type definitions that match the Supabase database schema.
 * These types are used for type-safe database operations with Supabase clients.
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          created_at: string
          last_sign_in: string | null
        }
        Insert: {
          id?: string
          email: string
          created_at?: string
          last_sign_in?: string | null
        }
        Update: {
          id?: string
          email?: string
          created_at?: string
          last_sign_in?: string | null
        }
      }
      babies: {
        Row: {
          id: string
          name: string | null
          birth_date: string
          feeding_type: 'breast' | 'bottle' | 'mixed' | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name?: string | null
          birth_date: string
          feeding_type?: 'breast' | 'bottle' | 'mixed' | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string | null
          birth_date?: string
          feeding_type?: 'breast' | 'bottle' | 'mixed' | null
          created_at?: string
          updated_at?: string
        }
      }
      baby_access: {
        Row: {
          id: string
          baby_id: string
          user_id: string
          role: 'parent' | 'caregiver'
          created_at: string
        }
        Insert: {
          id?: string
          baby_id: string
          user_id: string
          role?: 'parent' | 'caregiver'
          created_at?: string
        }
        Update: {
          id?: string
          baby_id?: string
          user_id?: string
          role?: 'parent' | 'caregiver'
          created_at?: string
        }
      }
      events: {
        Row: {
          id: string
          baby_id: string
          user_id: string
          type: 'feed' | 'nap_start' | 'nap_end' | 'cry'
          timestamp: string
          duration: number | null
          metadata: Json
        }
        Insert: {
          id?: string
          baby_id: string
          user_id: string
          type: 'feed' | 'nap_start' | 'nap_end' | 'cry'
          timestamp?: string
          duration?: number | null
          metadata?: Json
        }
        Update: {
          id?: string
          baby_id?: string
          user_id?: string
          type?: 'feed' | 'nap_start' | 'nap_end' | 'cry'
          timestamp?: string
          duration?: number | null
          metadata?: Json
        }
      }
      moments: {
        Row: {
          id: string
          baby_id: string
          user_id: string
          category: 'feed' | 'sleep' | 'cry' | 'uncertain'
          preset_id: string | null
          text_snapshot: string
          timestamp: string
          created_at: string
        }
        Insert: {
          id?: string
          baby_id: string
          user_id: string
          category: 'feed' | 'sleep' | 'cry' | 'uncertain'
          preset_id?: string | null
          text_snapshot: string
          timestamp?: string
          created_at?: string
        }
        Update: {
          id?: string
          baby_id?: string
          user_id?: string
          category?: 'feed' | 'sleep' | 'cry' | 'uncertain'
          preset_id?: string | null
          text_snapshot?: string
          timestamp?: string
          created_at?: string
        }
      }
      preset_sentences: {
        Row: {
          id: string
          category: 'feed' | 'sleep' | 'cry' | 'uncertain'
          text: string
          display_order: number
          created_at: string
        }
        Insert: {
          id: string
          category: 'feed' | 'sleep' | 'cry' | 'uncertain'
          text: string
          display_order: number
          created_at?: string
        }
        Update: {
          id?: string
          category?: 'feed' | 'sleep' | 'cry' | 'uncertain'
          text?: string
          display_order?: number
          created_at?: string
        }
      }
      reassurance_metadata: {
        Row: {
          id: string
          baby_id: string
          user_id: string
          moment_id: string | null
          created_at: string
        }
        Insert: {
          id?: string
          baby_id: string
          user_id: string
          moment_id?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          baby_id?: string
          user_id?: string
          moment_id?: string | null
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}
