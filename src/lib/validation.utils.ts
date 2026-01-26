/**
 * Validation Utilities
 * 
 * Helper functions for validating data using Zod schemas
 */

import { ZodSchema, ZodError } from 'zod'
import {
  BabyProfileInputSchema,
  MomentLogInputSchema,
  PresetSentenceSchema,
  ReassuranceResponseSchema,
  EventLogInputSchema,
  UserInputSchema,
  type BabyProfileInput,
  type MomentLogInput,
  type PresetSentence,
  type ReassuranceResponse,
  type EventLogInput,
  type UserInput
} from '@/types'

/**
 * Validation result type
 */
export type ValidationResult<T> =
  | { success: true; data: T }
  | { success: false; errors: Record<string, string[]> }

/**
 * Generic validation function
 */
export function validate<T>(
  schema: ZodSchema<T>,
  data: unknown
): ValidationResult<T> {
  try {
    const validated = schema.parse(data)
    return { success: true, data: validated }
  } catch (error) {
    if (error instanceof ZodError) {
      const errors: Record<string, string[]> = {}
      error.issues.forEach((err) => {
        const path = err.path.join('.')
        if (!errors[path]) {
          errors[path] = []
        }
        errors[path].push(err.message)
      })
      return { success: false, errors }
    }
    throw error
  }
}

/**
 * Validate baby profile input
 */
export function validateBabyProfile(
  data: unknown
): ValidationResult<BabyProfileInput> {
  return validate(BabyProfileInputSchema, data)
}

/**
 * Validate moment log input
 */
export function validateMomentLog(
  data: unknown
): ValidationResult<MomentLogInput> {
  return validate(MomentLogInputSchema, data)
}

/**
 * Validate preset sentence input
 */
export function validatePresetSentence(
  data: unknown
): ValidationResult<PresetSentence> {
  return validate(PresetSentenceSchema, data)
}

/**
 * Validate reassurance response input
 */
export function validateReassuranceResponse(
  data: unknown
): ValidationResult<ReassuranceResponse> {
  return validate(ReassuranceResponseSchema, data)
}

/**
 * Validate event log input
 */
export function validateEventLog(
  data: unknown
): ValidationResult<EventLogInput> {
  return validate(EventLogInputSchema, data)
}

/**
 * Validate user input
 */
export function validateUser(
  data: unknown
): ValidationResult<UserInput> {
  return validate(UserInputSchema, data)
}

/**
 * Safe parse - returns null on error instead of throwing
 */
export function safeParse<T>(
  schema: ZodSchema<T>,
  data: unknown
): T | null {
  const result = schema.safeParse(data)
  return result.success ? result.data : null
}

/**
 * Format validation errors for API responses
 */
export function formatValidationErrors(
  errors: Record<string, string[]>
): string {
  return Object.entries(errors)
    .map(([field, messages]) => `${field}: ${messages.join(', ')}`)
    .join('; ')
}
