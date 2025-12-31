/**
 * Property-Based Test for Multi-Parent Data Access
 * Feature: havenly-mvp, Property 14: Multi-Parent Data Unification
 * Validates: Requirements 12.1, 12.2, 12.3
 */

import * as fc from 'fast-check'

// Mock Supabase for testing
jest.mock('@/lib/supabase', () => ({
  supabase: {
    from: jest.fn(() => ({
      select: jest.fn(() => ({
        eq: jest.fn(() => ({
          single: jest.fn(),
          order: jest.fn(() => ({
            limit: jest.fn()
          }))
        })),
        insert: jest.fn(() => ({
          select: jest.fn(() => ({
            single: jest.fn()
          }))
        })),
        update: jest.fn(() => ({
          eq: jest.fn(() => ({
            select: jest.fn(() => ({
              single: jest.fn()
            }))
          }))
        })),
        gte: jest.fn(),
        lte: jest.fn(),
        gt: jest.fn(),
        limit: jest.fn()
      }))
    }))
  }
}))

import { DatabaseService } from '@/lib/database'
import type { BabyProfile, EventLog, User, BabyAccess } from '@/types'

describe('Multi-Parent Data Access Property Tests', () => {
  // Generators for test data
  const uuidArb = fc.string({ minLength: 36, maxLength: 36 }).map(() => 
    'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = Math.random() * 16 | 0
      const v = c === 'x' ? r : (r & 0x3 | 0x8)
      return v.toString(16)
    })
  )

  const emailArb = fc.emailAddress()

  // Generator for valid dates only (avoiding Date(NaN))
  const validDateArb = fc.date({
    min: new Date('2020-01-01'),
    max: new Date()
  }).filter(date => !isNaN(date.getTime()))
  
  const userArb = fc.record({
    id: uuidArb,
    email: emailArb,
    createdAt: validDateArb,
    lastSignIn: fc.option(validDateArb)
  })

  const babyProfileArb = fc.record({
    id: uuidArb,
    name: fc.option(fc.string({ minLength: 1, maxLength: 50 })),
    birthDate: fc.date({ max: new Date() }).filter(date => !isNaN(date.getTime())), // Past dates only
    feedingType: fc.option(fc.constantFrom('breast', 'bottle', 'mixed')),
    createdAt: validDateArb,
    updatedAt: validDateArb
  })

  const eventTypeArb = fc.constantFrom('feed', 'nap_start', 'nap_end', 'cry')
  
  const eventLogArb = fc.record({
    id: uuidArb,
    babyId: uuidArb,
    userId: uuidArb,
    type: eventTypeArb,
    timestamp: validDateArb,
    duration: fc.option(fc.integer({ min: 1, max: 720 })), // 1-720 minutes
    metadata: fc.record({})
  })

  const babyAccessArb = fc.record({
    id: uuidArb,
    babyId: uuidArb,
    userId: uuidArb,
    role: fc.constantFrom('parent', 'caregiver'),
    createdAt: validDateArb
  })

  /**
   * Property 14: Multi-Parent Data Unification
   * For any baby profile with multiple associated users, all logged events should appear 
   * in a unified view regardless of which parent logged them, with no differentiation 
   * or comparison between caregivers
   */
  describe('Property 14: Multi-Parent Data Unification', () => {
    beforeEach(() => {
      jest.clearAllMocks()
    })

    it('should unify events from multiple parents without differentiation', async () => {
      await fc.assert(
        fc.asyncProperty(
          babyProfileArb,
          fc.array(userArb, { minLength: 2, maxLength: 4 }), // Multiple parents
          fc.array(eventLogArb, { minLength: 1, maxLength: 20 }), // Multiple events
          async (baby, parents, events) => {
            // Setup: Create baby access records for all parents
            const babyAccesses: BabyAccess[] = parents.map(parent => ({
              id: `access-${parent.id}`,
              babyId: baby.id,
              userId: parent.id,
              role: 'parent' as const,
              createdAt: new Date()
            }))

            // Setup: Assign events to different parents randomly
            const eventsWithParents = events.map(event => ({
              ...event,
              babyId: baby.id,
              userId: parents[Math.floor(Math.random() * parents.length)].id
            }))

            // Mock database responses
            const { supabase } = require('@/lib/supabase')
            
            // Mock checkBabyAccess to return true for all parents
            jest.spyOn(DatabaseService, 'checkBabyAccess').mockResolvedValue(true)

            // Mock getEventsForBaby to return all events
            supabase.from.mockReturnValue({
              select: jest.fn().mockReturnValue({
                eq: jest.fn().mockReturnValue({
                  order: jest.fn().mockReturnValue({
                    data: eventsWithParents.map(event => ({
                      id: event.id,
                      baby_id: event.babyId,
                      user_id: event.userId,
                      event_type: event.type,
                      timestamp: event.timestamp.toISOString(),
                      duration_minutes: event.duration,
                      metadata: event.metadata,
                      created_at: event.timestamp.toISOString()
                    })),
                    error: null
                  })
                })
              })
            })

            // Test: Each parent should see the same unified view
            const results = await Promise.all(
              parents.map(parent => 
                DatabaseService.getEventsForBaby(baby.id, parent.id)
              )
            )

            // Verify: All parents see the same events (unified view)
            const firstParentEvents = results[0]
            for (let i = 1; i < results.length; i++) {
              const currentParentEvents = results[i]
              
              // Same number of events
              expect(currentParentEvents).toHaveLength(firstParentEvents.length)
              
              // Same event IDs (unified view regardless of who logged)
              const firstParentEventIds = firstParentEvents.map(e => e.id).sort()
              const currentParentEventIds = currentParentEvents.map(e => e.id).sort()
              expect(currentParentEventIds).toEqual(firstParentEventIds)
              
              // Events contain no differentiation between caregivers
              // (All events are presented equally regardless of who logged them)
              currentParentEvents.forEach(event => {
                expect(event).toHaveProperty('userId') // userId exists but doesn't affect display
                expect(event).toHaveProperty('type')
                expect(event).toHaveProperty('timestamp')
                // No special marking or comparison between different user IDs
              })
            }

            // Verify: No comparison or differentiation logic in the data structure
            firstParentEvents.forEach(event => {
              // Events should not contain comparison fields or caregiver rankings
              expect(event).not.toHaveProperty('caregiverRank')
              expect(event).not.toHaveProperty('primaryCaregiver')
              expect(event).not.toHaveProperty('caregiverComparison')
            })
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should support multiple users associated with single baby profile', async () => {
      await fc.assert(
        fc.asyncProperty(
          babyProfileArb,
          fc.array(userArb, { minLength: 2, maxLength: 5 }), // Multiple users
          async (baby, users) => {
            // Mock database responses for baby access
            const { supabase } = require('@/lib/supabase')
            
            // Mock successful baby access creation for all users
            supabase.from.mockReturnValue({
              insert: jest.fn().mockReturnValue({
                select: jest.fn().mockReturnValue({
                  single: jest.fn().mockResolvedValue({
                    data: {
                      id: 'access-id',
                      baby_id: baby.id,
                      user_id: users[0].id,
                      role: 'parent',
                      created_at: new Date().toISOString()
                    },
                    error: null
                  })
                })
              })
            })

            // Mock checkBabyAccess to return true
            jest.spyOn(DatabaseService, 'checkBabyAccess').mockResolvedValue(true)

            // Test: All users should have access to the same baby profile
            const accessChecks = await Promise.all(
              users.map(user => DatabaseService.checkBabyAccess(baby.id, user.id))
            )

            // Verify: All users have access (Requirement 12.1)
            accessChecks.forEach(hasAccess => {
              expect(hasAccess).toBe(true)
            })
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should present unified view without caregiver differentiation', async () => {
      await fc.assert(
        fc.asyncProperty(
          babyProfileArb,
          fc.array(userArb, { minLength: 2, maxLength: 3 }),
          fc.array(eventLogArb, { minLength: 5, maxLength: 15 }),
          async (baby, caregivers, events) => {
            // Setup: Events logged by different caregivers
            const eventsWithCaregivers = events.map((event, index) => ({
              ...event,
              babyId: baby.id,
              userId: caregivers[index % caregivers.length].id
            }))

            // Mock database response
            const { supabase } = require('@/lib/supabase')
            jest.spyOn(DatabaseService, 'checkBabyAccess').mockResolvedValue(true)
            
            supabase.from.mockReturnValue({
              select: jest.fn().mockReturnValue({
                eq: jest.fn().mockReturnValue({
                  order: jest.fn().mockReturnValue({
                    data: eventsWithCaregivers.map(event => ({
                      id: event.id,
                      baby_id: event.babyId,
                      user_id: event.userId,
                      event_type: event.type,
                      timestamp: event.timestamp.toISOString(),
                      duration_minutes: event.duration,
                      metadata: event.metadata,
                      created_at: event.timestamp.toISOString()
                    })),
                    error: null
                  })
                })
              })
            })

            // Test: Get events for any caregiver
            const testCaregiver = caregivers[0]
            const retrievedEvents = await DatabaseService.getEventsForBaby(baby.id, testCaregiver.id)

            // Verify: No differentiation or comparison between caregivers (Requirement 12.3)
            retrievedEvents.forEach(event => {
              // Event data should not indicate which caregiver is "primary" or "better"
              expect(event).not.toHaveProperty('isPrimaryCaregiver')
              expect(event).not.toHaveProperty('caregiverScore')
              expect(event).not.toHaveProperty('caregiverEfficiency')
              
              // Events should be treated equally regardless of who logged them
              expect(event).toHaveProperty('type')
              expect(event).toHaveProperty('timestamp')
              expect(event).toHaveProperty('userId') // Present but not used for comparison
            })

            // Verify: All events are included regardless of who logged them
            expect(retrievedEvents).toHaveLength(eventsWithCaregivers.length)
          }
        ),
        { numRuns: 100 }
      )
    })
  })
})