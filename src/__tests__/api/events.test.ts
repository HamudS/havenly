/**
 * Event Validation Tests
 * Tests the validation logic for events
 */

import { validateEventLogInput, validateEventLog } from '@/lib/validation'

describe('Event Validation', () => {
  describe('validateEventLogInput', () => {
    it('should accept valid feed event', () => {
      const result = validateEventLogInput({
        babyId: '123e4567-e89b-12d3-a456-426614174000',
        userId: '123e4567-e89b-12d3-a456-426614174001',
        type: 'feed',
        metadata: {},
      })
      
      expect(result.success).toBe(true)
    })

    it('should accept valid nap_start event', () => {
      const result = validateEventLogInput({
        babyId: '123e4567-e89b-12d3-a456-426614174000',
        userId: '123e4567-e89b-12d3-a456-426614174001',
        type: 'nap_start',
        metadata: {},
      })
      
      expect(result.success).toBe(true)
    })

    it('should accept valid nap_end event', () => {
      const result = validateEventLogInput({
        babyId: '123e4567-e89b-12d3-a456-426614174000',
        userId: '123e4567-e89b-12d3-a456-426614174001',
        type: 'nap_end',
        metadata: {},
      })
      
      expect(result.success).toBe(true)
    })

    it('should accept valid cry event', () => {
      const result = validateEventLogInput({
        babyId: '123e4567-e89b-12d3-a456-426614174000',
        userId: '123e4567-e89b-12d3-a456-426614174001',
        type: 'cry',
        metadata: {},
      })
      
      expect(result.success).toBe(true)
    })

    it('should reject invalid event types', () => {
      const result = validateEventLogInput({
        babyId: '123e4567-e89b-12d3-a456-426614174000',
        userId: '123e4567-e89b-12d3-a456-426614174001',
        type: 'invalid_type' as any,
        metadata: {},
      })
      
      expect(result.success).toBe(false)
    })

    it('should reject invalid UUIDs', () => {
      const result = validateEventLogInput({
        babyId: 'not-a-uuid',
        userId: '123e4567-e89b-12d3-a456-426614174001',
        type: 'feed',
        metadata: {},
      })
      
      expect(result.success).toBe(false)
    })

    it('should accept custom timestamp', () => {
      const customTime = new Date('2024-01-01T12:00:00Z')
      
      const result = validateEventLogInput({
        babyId: '123e4567-e89b-12d3-a456-426614174000',
        userId: '123e4567-e89b-12d3-a456-426614174001',
        type: 'feed',
        timestamp: customTime,
        metadata: {},
      })
      
      expect(result.success).toBe(true)
    })

    it('should accept metadata with custom fields', () => {
      const result = validateEventLogInput({
        babyId: '123e4567-e89b-12d3-a456-426614174000',
        userId: '123e4567-e89b-12d3-a456-426614174001',
        type: 'feed',
        metadata: {
          notes: 'Test note',
          amount: 100,
        },
      })
      
      expect(result.success).toBe(true)
    })
  })

  describe('validateEventLog (full event)', () => {
    it('should validate complete event log', () => {
      const result = validateEventLog({
        id: '123e4567-e89b-12d3-a456-426614174002',
        babyId: '123e4567-e89b-12d3-a456-426614174000',
        userId: '123e4567-e89b-12d3-a456-426614174001',
        type: 'feed',
        timestamp: new Date(),
        metadata: {},
      })
      
      expect(result.success).toBe(true)
    })

    it('should accept event with duration', () => {
      const result = validateEventLog({
        id: '123e4567-e89b-12d3-a456-426614174002',
        babyId: '123e4567-e89b-12d3-a456-426614174000',
        userId: '123e4567-e89b-12d3-a456-426614174001',
        type: 'nap_end',
        timestamp: new Date(),
        duration: 45, // 45 minutes
        metadata: {},
      })
      
      expect(result.success).toBe(true)
    })

    it('should reject negative duration', () => {
      const result = validateEventLog({
        id: '123e4567-e89b-12d3-a456-426614174002',
        babyId: '123e4567-e89b-12d3-a456-426614174000',
        userId: '123e4567-e89b-12d3-a456-426614174001',
        type: 'nap_end',
        timestamp: new Date(),
        duration: -10,
        metadata: {},
      })
      
      expect(result.success).toBe(false)
    })

    it('should reject zero duration', () => {
      const result = validateEventLog({
        id: '123e4567-e89b-12d3-a456-426614174002',
        babyId: '123e4567-e89b-12d3-a456-426614174000',
        userId: '123e4567-e89b-12d3-a456-426614174001',
        type: 'nap_end',
        timestamp: new Date(),
        duration: 0,
        metadata: {},
      })
      
      expect(result.success).toBe(false)
    })
  })
})

describe('Event Types', () => {
  it('should have all expected event types', () => {
    const { EventTypeSchema } = require('@/types')
    
    const validTypes = ['feed', 'nap_start', 'nap_end', 'cry']
    
    for (const type of validTypes) {
      expect(EventTypeSchema.safeParse(type).success).toBe(true)
    }
  })
})
