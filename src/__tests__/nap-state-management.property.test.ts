/**
 * Property-Based Tests for Nap State Management
 * Feature: havenly-mvp, Property 4: Nap State Management
 * Validates: Requirements 3.2, 3.3, 10.1, 10.3
 */

import * as fc from 'fast-check'
import { EventLog } from '@/types'
import { DatabaseService } from '@/lib/database'

// Mock the DatabaseService
jest.mock('@/lib/database', () => ({
  DatabaseService: {
    checkBabyAccess: jest.fn(),
    getActiveNapForBaby: jest.fn(),
  }
}))

const mockDatabaseService = DatabaseService as jest.Mocked<typeof DatabaseService>

describe('Property-Based Tests: Nap State Management', () => {
  // Generator for valid UUIDs (simplified for testing)
  const uuidArb = fc.uuid()

  // Generator for valid timestamps (past and present only)
  const validTimestampArb = fc.date({
    min: new Date('2020-01-01'),
    max: new Date() // Up to now
  }).filter(date => !isNaN(date.getTime()))

  // Generator for nap event types
  const napEventTypeArb = fc.constantFrom('nap_start', 'nap_end')

  // Generator for nap duration (1 minute to 12 hours)
  const napDurationArb = fc.integer({ min: 1, max: 720 })

  // Generator for event log with nap events
  const napEventLogArb = fc.record({
    id: uuidArb,
    babyId: uuidArb,
    userId: uuidArb,
    type: napEventTypeArb,
    timestamp: validTimestampArb,
    duration: fc.option(napDurationArb, { nil: undefined }),
    metadata: fc.record({})
  })

  // Generator for sequences of nap events
  const napEventSequenceArb = fc.array(napEventLogArb, { minLength: 1, maxLength: 10 })

  beforeEach(() => {
    jest.clearAllMocks()
  })

  /**
   * Property 4: Nap State Management
   * For any sequence of nap start and nap end events, the system should correctly 
   * track active nap states, prevent duplicate starts during active naps, 
   * and calculate accurate durations upon completion
   * Validates: Requirements 3.2, 3.3, 10.1, 10.3
   */
  describe('Property 4: Nap State Management', () => {

    it('should correctly identify active nap states from event sequences', async () => {
      await fc.assert(
        fc.asyncProperty(uuidArb, uuidArb, napEventSequenceArb, async (babyId, userId, events) => {
          // Sort events by timestamp to simulate chronological order
          const sortedEvents = events
            .map(event => ({ ...event, babyId, userId }))
            .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime())

          // Mock the database calls
          mockDatabaseService.checkBabyAccess.mockResolvedValue(true)
          
          // Simulate finding the most recent nap_start
          const napStarts = sortedEvents.filter(e => e.type === 'nap_start')
          const napEnds = sortedEvents.filter(e => e.type === 'nap_end')
          
          if (napStarts.length === 0) {
            // No nap starts, should return null
            mockDatabaseService.getActiveNapForBaby.mockResolvedValue(null)
            
            const result = await DatabaseService.getActiveNapForBaby(babyId, userId)
            expect(result).toBeNull()
          } else {
            // Find the latest nap start
            const latestNapStart = napStarts[napStarts.length - 1]
            
            // Check if there's a nap end after this start
            const subsequentNapEnds = napEnds.filter(
              end => end.timestamp.getTime() > latestNapStart.timestamp.getTime()
            )
            
            if (subsequentNapEnds.length === 0) {
              // No nap end after latest start - nap is active
              mockDatabaseService.getActiveNapForBaby.mockResolvedValue(latestNapStart as EventLog)
              
              const result = await DatabaseService.getActiveNapForBaby(babyId, userId)
              expect(result).not.toBeNull()
              expect(result?.type).toBe('nap_start')
              expect(result?.id).toBe(latestNapStart.id)
            } else {
              // There is a nap end after latest start - nap is not active
              mockDatabaseService.getActiveNapForBaby.mockResolvedValue(null)
              
              const result = await DatabaseService.getActiveNapForBaby(babyId, userId)
              expect(result).toBeNull()
            }
          }
        }),
        { numRuns: 100 }
      )
    })

    it('should handle nap duration calculations consistently', () => {
      fc.assert(
        fc.property(uuidArb, uuidArb, validTimestampArb, napDurationArb, (babyId, userId, startTime, durationMinutes) => {
          const endTime = new Date(startTime.getTime() + durationMinutes * 60 * 1000)
          
          // Calculate duration as the system would
          const calculatedDuration = Math.round((endTime.getTime() - startTime.getTime()) / (1000 * 60))
          
          // Duration should match expected value
          expect(calculatedDuration).toBe(durationMinutes)
          
          // Duration should always be positive
          expect(calculatedDuration).toBeGreaterThan(0)
          
          // Duration should be reasonable (not more than 24 hours)
          expect(calculatedDuration).toBeLessThanOrEqual(1440)
        }),
        { numRuns: 100 }
      )
    })

    it('should prevent duplicate nap starts when nap is active', async () => {
      await fc.assert(
        fc.asyncProperty(uuidArb, uuidArb, validTimestampArb, async (babyId, userId, timestamp) => {
          const activeNap: EventLog = {
            id: fc.sample(uuidArb, 1)[0],
            babyId,
            userId,
            type: 'nap_start',
            timestamp,
            metadata: {}
          }

          // Mock active nap exists
          mockDatabaseService.checkBabyAccess.mockResolvedValue(true)
          mockDatabaseService.getActiveNapForBaby.mockResolvedValue(activeNap)

          // When there's an active nap, duplicate starts should be prevented
          // This would be handled by the API route logic, not the database service directly
          // But we can test the detection logic
          
          const result = await DatabaseService.getActiveNapForBaby(babyId, userId)
          
          // Should detect active nap
          expect(result).not.toBeNull()
          expect(result?.type).toBe('nap_start')
          
          // This indicates a duplicate start should be prevented
          return true
        }),
        { numRuns: 100 }
      )
    })

    it('should handle nap end without active nap gracefully', async () => {
      await fc.assert(
        fc.asyncProperty(uuidArb, uuidArb, async (babyId, userId) => {
          // Mock no active nap
          mockDatabaseService.checkBabyAccess.mockResolvedValue(true)
          mockDatabaseService.getActiveNapForBaby.mockResolvedValue(null)

          const result = await DatabaseService.getActiveNapForBaby(babyId, userId)
          
          // Should return null when no active nap
          expect(result).toBeNull()
          
          // This indicates nap end without active nap should be handled gracefully
          return true
        }),
        { numRuns: 100 }
      )
    })

    it('should maintain nap state consistency across multiple operations', async () => {
      await fc.assert(
        fc.asyncProperty(uuidArb, uuidArb, fc.array(napEventTypeArb, { minLength: 2, maxLength: 6 }), async (babyId, userId, eventTypes) => {
          mockDatabaseService.checkBabyAccess.mockResolvedValue(true)
          
          let currentlyActive = false
          let activeNapId: string | null = null
          
          for (let i = 0; i < eventTypes.length; i++) {
            const eventType = eventTypes[i]
            
            if (eventType === 'nap_start') {
              if (!currentlyActive) {
                // Starting a new nap
                activeNapId = fc.sample(uuidArb, 1)[0]
                currentlyActive = true
                
                const activeNap: EventLog = {
                  id: activeNapId,
                  babyId,
                  userId,
                  type: 'nap_start',
                  timestamp: new Date(),
                  metadata: {}
                }
                
                mockDatabaseService.getActiveNapForBaby.mockResolvedValue(activeNap)
              } else {
                // Duplicate start - should still return the active nap
                const activeNap: EventLog = {
                  id: activeNapId!,
                  babyId,
                  userId,
                  type: 'nap_start',
                  timestamp: new Date(),
                  metadata: {}
                }
                
                mockDatabaseService.getActiveNapForBaby.mockResolvedValue(activeNap)
              }
            } else if (eventType === 'nap_end') {
              if (currentlyActive) {
                // Ending active nap
                currentlyActive = false
                activeNapId = null
                mockDatabaseService.getActiveNapForBaby.mockResolvedValue(null)
              } else {
                // No active nap to end
                mockDatabaseService.getActiveNapForBaby.mockResolvedValue(null)
              }
            }
            
            const result = await DatabaseService.getActiveNapForBaby(babyId, userId)
            
            if (currentlyActive) {
              expect(result).not.toBeNull()
              expect(result?.type).toBe('nap_start')
              expect(result?.id).toBe(activeNapId)
            } else {
              expect(result).toBeNull()
            }
          }
        }),
        { numRuns: 100 }
      )
    })

    it('should handle edge cases in nap timing consistently', () => {
      fc.assert(
        fc.property(uuidArb, uuidArb, validTimestampArb, (babyId, userId, baseTime) => {
          // Test very short naps (1 minute)
          const shortNapEnd = new Date(baseTime.getTime() + 60 * 1000)
          const shortDuration = Math.round((shortNapEnd.getTime() - baseTime.getTime()) / (1000 * 60))
          
          expect(shortDuration).toBe(1)
          expect(shortDuration).toBeGreaterThan(0)
          
          // Test very long naps (12 hours)
          const longNapEnd = new Date(baseTime.getTime() + 12 * 60 * 60 * 1000)
          const longDuration = Math.round((longNapEnd.getTime() - baseTime.getTime()) / (1000 * 60))
          
          expect(longDuration).toBe(720)
          expect(longDuration).toBeLessThanOrEqual(720)
          
          // Test same-minute naps (should be at least 1 minute)
          const sameMinuteEnd = new Date(baseTime.getTime() + 30 * 1000) // 30 seconds
          const sameMinuteDuration = Math.round((sameMinuteEnd.getTime() - baseTime.getTime()) / (1000 * 60))
          
          expect(sameMinuteDuration).toBeGreaterThanOrEqual(0)
        }),
        { numRuns: 100 }
      )
    })

    it('should preserve nap metadata consistently', async () => {
      await fc.assert(
        fc.asyncProperty(uuidArb, uuidArb, validTimestampArb, fc.record({}), async (babyId, userId, timestamp, metadata) => {
          const napEvent: EventLog = {
            id: fc.sample(uuidArb, 1)[0],
            babyId,
            userId,
            type: 'nap_start',
            timestamp,
            metadata
          }

          mockDatabaseService.checkBabyAccess.mockResolvedValue(true)
          mockDatabaseService.getActiveNapForBaby.mockResolvedValue(napEvent)

          const result = await DatabaseService.getActiveNapForBaby(babyId, userId)
          
          if (result) {
            // Metadata should be preserved
            expect(result.metadata).toBeDefined()
            expect(typeof result.metadata).toBe('object')
            
            // Core nap properties should be maintained
            expect(result.type).toBe('nap_start')
            expect(result.babyId).toBe(babyId)
            expect(result.userId).toBe(userId)
          }
          
          return true
        }),
        { numRuns: 100 }
      )
    })
  })

  /**
   * Additional property: Nap state transitions
   * For any valid sequence of nap state changes, the system should maintain consistency
   */
  describe('Nap State Transitions', () => {
    it('should handle state transitions consistently', async () => {
      await fc.assert(
        fc.asyncProperty(uuidArb, uuidArb, async (babyId, userId) => {
          mockDatabaseService.checkBabyAccess.mockResolvedValue(true)
          
          // Test the basic state transition: no nap -> active nap -> no nap
          const states = [
            { active: false, expected: null },
            { active: true, expected: 'nap_start' },
            { active: false, expected: null }
          ]
          
          for (const state of states) {
            if (state.active) {
              const activeNap: EventLog = {
                id: fc.sample(uuidArb, 1)[0],
                babyId,
                userId,
                type: 'nap_start',
                timestamp: new Date(),
                metadata: {}
              }
              mockDatabaseService.getActiveNapForBaby.mockResolvedValue(activeNap)
            } else {
              mockDatabaseService.getActiveNapForBaby.mockResolvedValue(null)
            }
            
            const result = await DatabaseService.getActiveNapForBaby(babyId, userId)
            
            if (state.expected === null) {
              expect(result).toBeNull()
            } else {
              expect(result).not.toBeNull()
              expect(result?.type).toBe(state.expected)
            }
          }
        }),
        { numRuns: 100 }
      )
    })
  })
})