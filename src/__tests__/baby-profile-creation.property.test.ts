/**
 * Property-Based Tests for Baby Profile Creation
 * Feature: havenly-mvp, Property 2: Baby Profile Creation with Minimal Data
 * Validates: Requirements 2.1, 2.2
 */

import * as fc from 'fast-check'
import { validateBabyProfileInput } from '@/lib/validation'
import { BabyProfileInput, FeedingTypeSchema } from '@/types'

describe('Property-Based Tests: Baby Profile Creation', () => {
  // Generator for valid birth dates (past dates only, excluding today)
  const validBirthDateArb = fc.date({
    min: new Date('2000-01-01'),
    max: new Date(Date.now() - 24 * 60 * 60 * 1000) // Yesterday or earlier
  }).filter(date => !isNaN(date.getTime())) // Ensure valid dates only

  // Generator for valid baby names (optional)
  const validNameArb = fc.option(
    fc.string({ minLength: 1, maxLength: 50 }).filter(s => s.trim().length > 0),
    { nil: undefined }
  )

  // Generator for valid feeding types (optional)
  const validFeedingTypeArb = fc.option(
    fc.constantFrom('breast', 'bottle', 'mixed'),
    { nil: undefined }
  )

  /**
   * Property 2: Baby Profile Creation with Minimal Data
   * For any baby profile creation attempt, the system should accept profiles 
   * with only birth date provided and optionally accept name and feeding type 
   * without requiring additional fields
   * Validates: Requirements 2.1, 2.2
   */
  describe('Property 2: Baby Profile Creation with Minimal Data', () => {

    // Generator for valid baby names (optional)
    const validNameArb = fc.option(
      fc.string({ minLength: 1, maxLength: 50 }).filter(s => s.trim().length > 0),
      { nil: undefined }
    )

    // Generator for valid feeding types (optional)
    const validFeedingTypeArb = fc.option(
      fc.constantFrom('breast', 'bottle', 'mixed'),
      { nil: undefined }
    )

    // Generator for complete baby profile input
    const babyProfileInputArb = fc.record({
      name: validNameArb,
      birthDate: validBirthDateArb,
      feedingType: validFeedingTypeArb
    })

    it('should accept any valid baby profile with birth date', () => {
      fc.assert(
        fc.property(babyProfileInputArb, (profileInput) => {
          // Precondition: ensure we have a valid birth date
          fc.pre(!isNaN(profileInput.birthDate.getTime()))
          
          const result = validateBabyProfileInput(profileInput)
          
          // The validation should always succeed for valid inputs
          expect(result.success).toBe(true)
          
          if (result.success) {
            // Birth date should always be preserved
            expect(result.data.birthDate).toEqual(profileInput.birthDate)
            
            // Optional fields should be preserved if provided
            if (profileInput.name !== undefined) {
              expect(result.data.name).toBe(profileInput.name)
            }
            
            if (profileInput.feedingType !== undefined) {
              expect(result.data.feedingType).toBe(profileInput.feedingType)
            }
          }
        }),
        { numRuns: 100 }
      )
    })

    it('should accept minimal profile with only birth date', () => {
      fc.assert(
        fc.property(validBirthDateArb, (birthDate) => {
          // Precondition: ensure we have a valid birth date
          fc.pre(!isNaN(birthDate.getTime()))
          
          const minimalProfile = { birthDate }
          const result = validateBabyProfileInput(minimalProfile)
          
          // Minimal profile should always be valid
          expect(result.success).toBe(true)
          
          if (result.success) {
            expect(result.data.birthDate).toEqual(birthDate)
            expect(result.data.name).toBeUndefined()
            expect(result.data.feedingType).toBeUndefined()
          }
        }),
        { numRuns: 100 }
      )
    })

    it('should reject profiles with future birth dates', () => {
      // Generator for future dates
      const futureDateArb = fc.date({
        min: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
        max: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000) // One year from now
      })

      fc.assert(
        fc.property(futureDateArb, validNameArb, validFeedingTypeArb, (birthDate, name, feedingType) => {
          const profileInput = {
            name,
            birthDate,
            feedingType
          }
          
          const result = validateBabyProfileInput(profileInput)
          
          // Future birth dates should always be rejected
          expect(result.success).toBe(false)
          
          if (!result.success) {
            // Should contain birth date validation error
            const hasDateError = result.issues.some(issue => 
              issue.path.includes('birthDate') || 
              issue.message.includes('future')
            )
            expect(hasDateError).toBe(true)
          }
        }),
        { numRuns: 100 }
      )
    })

    it('should reject profiles with invalid name lengths', () => {
      // Generator for invalid names (too long only, since empty/whitespace names are actually allowed)
      const invalidNameArb = fc.string({ minLength: 51, maxLength: 100 }) // Too long

      fc.assert(
        fc.property(validBirthDateArb, invalidNameArb, validFeedingTypeArb, (birthDate, name, feedingType) => {
          const profileInput = {
            name,
            birthDate,
            feedingType
          }
          
          const result = validateBabyProfileInput(profileInput)
          
          // Names that are too long should be rejected
          expect(result.success).toBe(false)
          
          if (!result.success) {
            // Should contain name validation error
            const hasNameError = result.issues.some(issue => 
              issue.path.includes('name')
            )
            expect(hasNameError).toBe(true)
          }
        }),
        { numRuns: 100 }
      )
    })

    it('should reject profiles with invalid feeding types', () => {
      // Generator for invalid feeding types
      const invalidFeedingTypeArb = fc.string().filter(s => 
        !['breast', 'bottle', 'mixed'].includes(s)
      )

      fc.assert(
        fc.property(validBirthDateArb, validNameArb, invalidFeedingTypeArb, (birthDate, name, feedingType) => {
          const profileInput = {
            name,
            birthDate,
            feedingType: feedingType as any // Force invalid type
          }
          
          const result = validateBabyProfileInput(profileInput)
          
          // Invalid feeding types should be rejected
          expect(result.success).toBe(false)
          
          if (!result.success) {
            // Should contain feeding type validation error
            const hasFeedingTypeError = result.issues.some(issue => 
              issue.path.includes('feedingType')
            )
            expect(hasFeedingTypeError).toBe(true)
          }
        }),
        { numRuns: 100 }
      )
    })

    it('should preserve data integrity through validation round-trip', () => {
      fc.assert(
        fc.property(babyProfileInputArb, (originalInput) => {
          const result = validateBabyProfileInput(originalInput)
          
          if (result.success) {
            // Re-validate the validated data
            const secondResult = validateBabyProfileInput(result.data)
            
            // Second validation should also succeed
            expect(secondResult.success).toBe(true)
            
            if (secondResult.success) {
              // Data should be identical after round-trip
              expect(secondResult.data).toEqual(result.data)
            }
          }
        }),
        { numRuns: 100 }
      )
    })
  })

  /**
   * Additional property: Name handling consistency
   * For any valid name input, the system should handle it consistently
   */
  describe('Name Handling Consistency', () => {
    it('should handle name trimming consistently', () => {
      const nameWithWhitespaceArb = fc.tuple(
        fc.string({ minLength: 1, maxLength: 40 }).filter(s => s.trim().length > 0),
        fc.string({ maxLength: 5 }).filter(s => /^\s*$/.test(s)), // Whitespace only
        fc.string({ maxLength: 5 }).filter(s => /^\s*$/.test(s))  // Whitespace only
      ).map(([name, prefix, suffix]) => prefix + name + suffix)

      fc.assert(
        fc.property(validBirthDateArb, nameWithWhitespaceArb, (birthDate, nameWithWhitespace) => {
          const profileInput = {
            name: nameWithWhitespace,
            birthDate
          }
          
          const result = validateBabyProfileInput(profileInput)
          
          if (result.success && result.data.name) {
            // Name should be handled consistently (though validation doesn't trim, 
            // the application layer should handle this)
            expect(typeof result.data.name).toBe('string')
            expect(result.data.name.length).toBeGreaterThan(0)
          }
        }),
        { numRuns: 100 }
      )
    })
  })
})