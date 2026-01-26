/**
 * Data Transformation Utilities
 * 
 * Helper functions for transforming data between database rows and application types
 */

import type { Database } from '@/types/database.types'
import type {
  BabyProfile,
  MomentLog,
  PresetSentence,
  EventLog,
  User,
  BabyAccess
} from '@/types'

type BabyRow = Database['public']['Tables']['babies']['Row']
type MomentRow = Database['public']['Tables']['moments']['Row']
type PresetSentenceRow = Database['public']['Tables']['preset_sentences']['Row']
type EventRow = Database['public']['Tables']['events']['Row']
type UserRow = Database['public']['Tables']['users']['Row']
type BabyAccessRow = Database['public']['Tables']['baby_access']['Row']

/**
 * Transform database baby row to BabyProfile type
 */
export function transformBabyRow(row: BabyRow): BabyProfile {
  return {
    id: row.id,
    name: row.name ?? undefined,
    birthDate: new Date(row.birth_date),
    feedingType: row.feeding_type ?? undefined,
    createdAt: new Date(row.created_at),
    updatedAt: new Date(row.updated_at)
  }
}

/**
 * Transform database moment row to MomentLog type
 */
export function transformMomentRow(row: MomentRow): MomentLog {
  return {
    id: row.id,
    babyId: row.baby_id,
    userId: row.user_id,
    category: row.category,
    presetId: row.preset_id ?? undefined,
    textSnapshot: row.text_snapshot,
    timestamp: new Date(row.timestamp),
    createdAt: new Date(row.created_at)
  }
}

/**
 * Transform database preset sentence row to PresetSentence type
 */
export function transformPresetSentenceRow(row: PresetSentenceRow): PresetSentence {
  return {
    id: row.id,
    category: row.category,
    text: row.text,
    displayOrder: row.display_order
  }
}

/**
 * Transform database event row to EventLog type
 */
export function transformEventRow(row: EventRow): EventLog {
  return {
    id: row.id,
    babyId: row.baby_id,
    userId: row.user_id,
    type: row.type,
    timestamp: new Date(row.timestamp),
    duration: row.duration ?? undefined,
    metadata: (row.metadata as Record<string, any>) ?? {}
  }
}

/**
 * Transform database user row to User type
 */
export function transformUserRow(row: UserRow): User {
  return {
    id: row.id,
    email: row.email,
    createdAt: new Date(row.created_at),
    lastSignIn: row.last_sign_in ? new Date(row.last_sign_in) : undefined
  }
}

/**
 * Transform database baby access row to BabyAccess type
 */
export function transformBabyAccessRow(row: BabyAccessRow): BabyAccess {
  return {
    id: row.id,
    babyId: row.baby_id,
    userId: row.user_id,
    role: row.role,
    createdAt: new Date(row.created_at)
  }
}

/**
 * Transform BabyProfile to database insert format
 */
export function toBabyInsert(
  profile: Partial<BabyProfile>
): Database['public']['Tables']['babies']['Insert'] {
  return {
    id: profile.id,
    name: profile.name ?? null,
    birth_date: profile.birthDate?.toISOString().split('T')[0] ?? '',
    feeding_type: profile.feedingType ?? null,
    created_at: profile.createdAt?.toISOString(),
    updated_at: profile.updatedAt?.toISOString()
  }
}

/**
 * Transform MomentLog to database insert format
 */
export function toMomentInsert(
  moment: Partial<MomentLog>
): Database['public']['Tables']['moments']['Insert'] {
  return {
    id: moment.id,
    baby_id: moment.babyId ?? '',
    user_id: moment.userId ?? '',
    category: moment.category ?? 'uncertain',
    preset_id: moment.presetId ?? null,
    text_snapshot: moment.textSnapshot ?? '',
    timestamp: moment.timestamp?.toISOString(),
    created_at: moment.createdAt?.toISOString()
  }
}

/**
 * Transform EventLog to database insert format
 */
export function toEventInsert(
  event: Partial<EventLog>
): Database['public']['Tables']['events']['Insert'] {
  return {
    id: event.id,
    baby_id: event.babyId ?? '',
    user_id: event.userId ?? '',
    type: event.type ?? 'feed',
    timestamp: event.timestamp?.toISOString(),
    duration: event.duration ?? null,
    metadata: event.metadata ?? {}
  }
}

/**
 * Calculate baby age in days from birth date
 */
export function calculateBabyAgeDays(birthDate: Date): number {
  const now = new Date()
  const diffTime = Math.abs(now.getTime() - birthDate.getTime())
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24))
  return diffDays
}

/**
 * Calculate baby age in weeks from birth date
 */
export function calculateBabyAgeWeeks(birthDate: Date): number {
  const days = calculateBabyAgeDays(birthDate)
  return Math.floor(days / 7)
}

/**
 * Get time of day from timestamp
 */
export function getTimeOfDay(
  timestamp: Date
): 'morning' | 'afternoon' | 'evening' | 'night' {
  const hour = timestamp.getHours()
  
  if (hour >= 5 && hour < 12) return 'morning'
  if (hour >= 12 && hour < 17) return 'afternoon'
  if (hour >= 17 && hour < 21) return 'evening'
  return 'night'
}
