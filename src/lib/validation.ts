import { z } from 'zod'
import {
  BabyProfileSchema,
  BabyProfileInputSchema,
  EventLogSchema,
  EventLogInputSchema,
  UserSchema,
  UserInputSchema,
  BabyAccessSchema,
  ReassuranceResponseSchema,
  ReassuranceMetadataSchema,
  type BabyProfile,
  type BabyProfileInput,
  type EventLog,
  type EventLogInput,
  type User,
  type UserInput,
  type BabyAccess,
  type ReassuranceResponse,
  type ReassuranceMetadata
} from '@/types'

// Validation result type
export type ValidationResult<T> = {
  success: true
  data: T
} | {
  success: false
  error: string
  issues: z.ZodIssue[]
}

// Generic validation function
function validateData<T>(schema: z.ZodSchema<T>, data: unknown): ValidationResult<T> {
  try {
    const result = schema.parse(data)
    return { success: true, data: result }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        success: false,
        error: 'Validation failed',
        issues: error.issues
      }
    }
    return {
      success: false,
      error: 'Unknown validation error',
      issues: []
    }
  }
}

// Baby profile validation functions
export function validateBabyProfile(data: unknown): ValidationResult<BabyProfile> {
  return validateData(BabyProfileSchema, data)
}

export function validateBabyProfileInput(data: unknown): ValidationResult<BabyProfileInput> {
  return validateData(BabyProfileInputSchema, data)
}

// Event log validation functions
export function validateEventLog(data: unknown): ValidationResult<EventLog> {
  return validateData(EventLogSchema, data)
}

export function validateEventLogInput(data: unknown): ValidationResult<EventLogInput> {
  return validateData(EventLogInputSchema, data)
}

// User validation functions
export function validateUser(data: unknown): ValidationResult<User> {
  return validateData(UserSchema, data)
}

export function validateUserInput(data: unknown): ValidationResult<UserInput> {
  return validateData(UserInputSchema, data)
}

// Baby access validation functions
export function validateBabyAccess(data: unknown): ValidationResult<BabyAccess> {
  return validateData(BabyAccessSchema, data)
}

// Reassurance validation functions
export function validateReassuranceResponse(data: unknown): ValidationResult<ReassuranceResponse> {
  return validateData(ReassuranceResponseSchema, data)
}

export function validateReassuranceMetadata(data: unknown): ValidationResult<ReassuranceMetadata> {
  return validateData(ReassuranceMetadataSchema, data)
}

// Utility functions for common validations
export function isValidEmail(email: string): boolean {
  return z.string().email().safeParse(email).success
}

export function isValidUUID(id: string): boolean {
  return z.string().uuid().safeParse(id).success
}

export function isValidBirthDate(date: Date): boolean {
  return date <= new Date() && date >= new Date('1900-01-01')
}

export function calculateBabyAge(birthDate: Date): number {
  const now = new Date()
  const diffTime = Math.abs(now.getTime() - birthDate.getTime())
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) // age in days
}

// Helper function to format validation errors for user display
export function formatValidationError(issues: z.ZodIssue[]): string {
  return issues
    .map(issue => {
      const path = issue.path.length > 0 ? `${issue.path.join('.')}: ` : ''
      return `${path}${issue.message}`
    })
    .join(', ')
}

// Database row transformation utilities
export function transformDatabaseRowToBabyProfile(row: any): BabyProfile {
  return {
    id: row.id,
    name: row.name || undefined,
    birthDate: new Date(row.birth_date),
    feedingType: row.feeding_type || undefined,
    createdAt: new Date(row.created_at),
    updatedAt: new Date(row.updated_at)
  }
}

export function transformDatabaseRowToEventLog(row: any): EventLog {
  return {
    id: row.id,
    babyId: row.baby_id,
    userId: row.user_id,
    type: row.event_type,
    timestamp: new Date(row.timestamp),
    duration: row.duration_minutes || undefined,
    metadata: row.metadata || {}
  }
}

export function transformDatabaseRowToUser(row: any): User {
  return {
    id: row.id,
    email: row.email,
    createdAt: new Date(row.created_at),
    lastSignIn: row.last_sign_in ? new Date(row.last_sign_in) : undefined
  }
}

export function transformDatabaseRowToBabyAccess(row: any): BabyAccess {
  return {
    id: row.id,
    babyId: row.baby_id,
    userId: row.user_id,
    role: row.role,
    createdAt: new Date(row.created_at)
  }
}