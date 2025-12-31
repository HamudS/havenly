/**
 * Property-Based Tests for Event Logging Consistency
 * Feature: havenly-mvp, Property 3: Event Logging Consistency
 * Validates: Requirements 3.1, 3.4, 3.6
 */

import * as fc from 'fast-check'
import { validateEventLogInput } from '@/lib/validation'
import { EventLogInput, EventTypeSchema } from '@/types'

describe('Property-Based Tests: Event Logging Consistency', () => {
  // Generator for valid UUIDs (simplified for testing)
  const uuidArb = fc.uuid()

  // Generator for valid event types
  const eventTypeArb = fc.constantFrom('feed', 'nap_start', 'nap_end', 'cry')

  // Generator for valid timestamps (past and present only)
  const validTimestampArb = fc.date({
    min: new Date('2020-01-01'),
    max: new Date() // Up to now
  }).filter(date => !isNaN(date.getTime()))

  // Generator for valid duration (for nap_end events)
  const validDurationArb = fc.option(
    fc.integer({ min: 1, max: 720 }), // 1 minute to 12 hours
    { nil: undefined }
  )

  // Generator for metadata objects
  const metadataArb = fc.option(
    fc.record({
      manualOverride: fc.option(fc.boolean(), { nil: undefined }),
      napStartId: fc.option(uuidArb, { nil: undefined }),
      napStartTime: fc.option(
        validTimestampArb.filter(d => !isNaN(d.getTime())).map(d => d.toISOString()), 
        { nil: undefined }
      )
    }),
    { nil: {} }
  )

  // Generator for complete event log input
  const eventLogInputArb = fc.record({
    babyId: uuidArb,
    userId: uuidArb,
    type: eventTypeArb,
    timestamp: fc.option(validTimestampArb, { nil: undefined }),
    duration: validDurationArb,
    metadata: metadataArb
  })

  /**
   * Property 3: Event Logging Consistency
   * For any event type (feed, nap_start, nap_end, cry), when logged, 
   * the system should create a timestamped record without requiring 
   * additional data entry beyond the event type itself
   * Validates: Requirements 3.1, 3.4, 3.6
   */
  describe('Property 3: Event Logging Consistency', () => {

    it('should accept any valid event with minimal required data', () => {
      fc.assert(
        fc.property(uuidArb, uuidArb, eventTypeArb, (babyId, userId, eventType) => {
          const minimalEvent: EventLogInput = {
            babyId,
            userId,
            type: eventType,
            metadata: {}
          }
          
          const result = validateEventLogInput(minimalEvent)
          
          // Minimal event should always be valid
          expect(result.success).toBe(true)
          
          if (result.success) {
            expect(result.data.babyId).toBe(babyId)
            expect(result.data.userId).toBe(userId)
            expect(result.data.type).toBe(eventType)
            // Timestamp should be optional (will be set by server if not provided)
            // Duration should be optional
            // Metadata should default to empty object
            expect(result.data.metadata).toBeDefined()
          }
        }),
        { numRuns: 100 }
      )
    })

    it('should preserve all provided event data consistently', () => {
      fc.assert(
        fc.property(eventLogInputArb, (eventInput) => {
          const result = validateEventLogInput(eventInput)
          
          // All valid inputs should be accepted
          expect(result.success).toBe(true)
          
          if (result.success) {
            // All provided data should be preserved
            expect(result.data.babyId).toBe(eventInput.babyId)
            expect(result.data.userId).toBe(eventInput.userId)
            expect(result.data.type).toBe(eventInput.type)
            
            if (eventInput.timestamp) {
              expect(result.data.timestamp).toEqual(eventInput.timestamp)
            }
            
            if (eventInput.duration !== undefined) {
              expect(result.data.duration).toBe(eventInput.duration)
            }
            
            if (eventInput.metadata) {
              expect(result.data.metadata).toEqual(eventInput.metadata)
            }
          }
        }),
        { numRuns: 100 }
      )
    })

    it('should handle timestamp-only logging for all event types', () => {
      fc.assert(
        fc.property(uuidArb, uuidArb, eventTypeArb, validTimestampArb, (babyId, userId, eventType, timestamp) => {
          const timestampOnlyEvent: EventLogInput = {
            babyId,
            userId,
            type: eventType,
            timestamp,
            metadata: {}
          }
          
          const result = validateEventLogInput(timestampOnlyEvent)
          
          // Timestamp-only events should always be valid
          expect(result.success).toBe(true)
          
          if (result.success) {
            expect(result.data.babyId).toBe(babyId)
            expect(result.data.userId).toBe(userId)
            expect(result.data.type).toBe(eventType)
            expect(result.data.timestamp).toEqual(timestamp)
          }
        }),
        { numRuns: 100 }
      )
    })

    it('should reject events with invalid event types', () => {
      const invalidEventTypeArb = fc.string().filter(s => 
        !['feed', 'nap_start', 'nap_end', 'cry'].includes(s)
      )

      fc.assert(
        fc.property(uuidArb, uuidArb, invalidEventTypeArb, (babyId, userId, invalidType) => {
          const invalidEvent = {
            babyId,
            userId,
            type: invalidType as any // Force invalid type
          }
          
          const result = validateEventLogInput(invalidEvent)
          
          // Invalid event types should be rejected
          expect(result.success).toBe(false)
          
          if (!result.success) {
            // Should contain event type validation error
            const hasTypeError = result.issues.some(issue => 
              issue.path.includes('type')
            )
            expect(hasTypeError).toBe(true)
          }
        }),
        { numRuns: 100 }
      )
    })

    it('should reject events with invalid UUIDs', () => {
      const invalidUuidArb = fc.string().filter(s => 
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s)
      )

      fc.assert(
        fc.property(invalidUuidArb, uuidArb, eventTypeArb, (invalidBabyId, userId, eventType) => {
          const invalidEvent = {
            babyId: invalidBabyId,
            userId,
            type: eventType
          }
          
          const result = validateEventLogInput(invalidEvent)
          
          // Invalid UUIDs should be rejected
          expect(result.success).toBe(false)
          
          if (!result.success) {
            // Should contain UUID validation error
            const hasUuidError = result.issues.some(issue => 
              issue.path.includes('babyId')
            )
            expect(hasUuidError).toBe(true)
          }
        }),
        { numRuns: 100 }
      )
    })

    it('should handle duration values consistently for nap events', () => {
      const napEventTypeArb = fc.constantFrom('nap_start', 'nap_end')
      
      fc.assert(
        fc.property(uuidArb, uuidArb, napEventTypeArb, validDurationArb, (babyId, userId, napType, duration) => {
          const napEvent: EventLogInput = {
            babyId,
            userId,
            type: napType,
            duration,
            metadata: {}
          }
          
          const result = validateEventLogInput(napEvent)
          
          // Nap events with duration should be valid
          expect(result.success).toBe(true)
          
          if (result.success && duration !== undefined) {
            expect(result.data.duration).toBe(duration)
          }
        }),
        { numRuns: 100 }
      )
    })

    it('should preserve data integrity through validation round-trip', () => {
      fc.assert(
        fc.property(eventLogInputArb, (originalInput) => {
          const result = validateEventLogInput(originalInput)
          
          if (result.success) {
            // Re-validate the validated data
            const secondResult = validateEventLogInput(result.data)
            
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

    it('should handle metadata consistently across all event types', () => {
      fc.assert(
        fc.property(uuidArb, uuidArb, eventTypeArb, metadataArb, (babyId, userId, eventType, metadata) => {
          const eventWithMetadata: EventLogInput = {
            babyId,
            userId,
            type: eventType,
            metadata
          }
          
          const result = validateEventLogInput(eventWithMetadata)
          
          // Events with metadata should be valid
          expect(result.success).toBe(true)
          
          if (result.success) {
            expect(result.data.metadata).toBeDefined()
            if (metadata && Object.keys(metadata).length > 0) {
              expect(result.data.metadata).toEqual(metadata)
            }
          }
        }),
        { numRuns: 100 }
      )
    })
  })

  /**
   * Additional property: Event type consistency
   * For any event type, the validation should be consistent regardless of other fields
   */
  describe('Event Type Consistency', () => {
    it('should validate event types consistently regardless of other data', () => {
      fc.assert(
        fc.property(eventTypeArb, (eventType) => {
          const minimalEvent1: EventLogInput = {
            babyId: '123e4567-e89b-12d3-a456-426614174000',
            userId: '123e4567-e89b-12d3-a456-426614174001',
            type: eventType,
            metadata: {}
          }
          
          const enrichedEvent: EventLogInput = {
            babyId: '123e4567-e89b-12d3-a456-426614174000',
            userId: '123e4567-e89b-12d3-a456-426614174001',
            type: eventType,
            timestamp: new Date(),
            duration: 30,
            metadata: { test: true }
          }
          
          const result1 = validateEventLogInput(minimalEvent1)
          const result2 = validateEventLogInput(enrichedEvent)
          
          // Both should have the same validation outcome for the event type
          expect(result1.success).toBe(result2.success)
          
          if (result1.success && result2.success) {
            expect(result1.data.type).toBe(result2.data.type)
            expect(result1.data.type).toBe(eventType)
          }
        }),
        { numRuns: 100 }
      )
    })
  })
})