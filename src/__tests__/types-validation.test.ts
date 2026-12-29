/**
 * Type Validation Tests
 * 
 * Tests for TypeScript data models and validation functions
 */

import {
  validateBabyProfile,
  validateMomentLog,
  validatePresetSentence,
  validateReassuranceResponse,
} from '@/lib/validation.utils'
import {
  transformBabyRow,
  transformMomentRow,
  transformPresetSentenceRow,
  calculateBabyAgeDays,
  calculateBabyAgeWeeks,
  getTimeOfDay,
} from '@/lib/data-transforms'
import type {
  BabyProfileInput,
  MomentLogInput,
  PresetSentence as PresetSentenceInput,
  ReassuranceResponse,
} from '@/types'

type ReassuranceResponseInput = ReassuranceResponse

describe('Data Validation', () => {
  describe('validateBabyProfile', () => {
    it('should validate valid baby profile input', () => {
      const input: BabyProfileInput = {
        birthDate: new Date('2024-01-15'),
        name: 'Emma',
        feedingType: 'breast'
      }

      const result = validateBabyProfile(input)
      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data.name).toBe('Emma')
        expect(result.data.feedingType).toBe('breast')
      }
    })

    it('should validate baby profile with only required fields', () => {
      const input: BabyProfileInput = {
        birthDate: new Date('2024-01-15')
      }

      const result = validateBabyProfile(input)
      expect(result.success).toBe(true)
    })

    it('should reject future birth dates', () => {
      const futureDate = new Date()
      futureDate.setFullYear(futureDate.getFullYear() + 1)

      const input = {
        birthDate: futureDate
      }

      const result = validateBabyProfile(input)
      expect(result.success).toBe(false)
    })
  })

  describe('validateMomentLog', () => {
    it('should validate valid moment log input', () => {
      const input: MomentLogInput = {
        babyId: '123e4567-e89b-12d3-a456-426614174000',
        userId: '123e4567-e89b-12d3-a456-426614174001',
        category: 'feed',
        presetId: 'feed_1',
        textSnapshot: 'Feeding felt harder than usual today'
      }

      const result = validateMomentLog(input)
      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data.category).toBe('feed')
        expect(result.data.textSnapshot).toBe('Feeding felt harder than usual today')
      }
    })

    it('should reject empty text snapshot', () => {
      const input = {
        babyId: '123e4567-e89b-12d3-a456-426614174000',
        userId: '123e4567-e89b-12d3-a456-426614174001',
        category: 'feed',
        textSnapshot: ''
      }

      const result = validateMomentLog(input)
      expect(result.success).toBe(false)
    })

    it('should reject text snapshot over 500 characters', () => {
      const input = {
        babyId: '123e4567-e89b-12d3-a456-426614174000',
        userId: '123e4567-e89b-12d3-a456-426614174001',
        category: 'feed',
        textSnapshot: 'a'.repeat(501)
      }

      const result = validateMomentLog(input)
      expect(result.success).toBe(false)
    })
  })

  describe('validatePresetSentence', () => {
    it('should validate valid preset sentence input', () => {
      const input: PresetSentenceInput = {
        id: 'feed_1',
        category: 'feed',
        text: 'Feeding felt harder than usual today',
        displayOrder: 1
      }

      const result = validatePresetSentence(input)
      expect(result.success).toBe(true)
    })

    it('should reject text under 10 characters', () => {
      const input = {
        id: 'feed_1',
        category: 'feed',
        text: 'Short',
        displayOrder: 1
      }

      const result = validatePresetSentence(input)
      expect(result.success).toBe(false)
    })
  })

  describe('validateReassuranceResponse', () => {
    it('should validate valid reassurance response input', () => {
      const input: ReassuranceResponseInput = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        content: 'Take a deep breath. This is common for babies at this age.',
        timestamp: new Date('2024-02-15T09:00:00Z'),
        context: {
          babyAge: 30,
          recentEvents: [],
          patterns: {
            feedingFrequency: 'moderate',
            napDuration: 'moderate',
            cryingPattern: 'minimal',
            overallTrend: 'stable'
          },
          timeOfDay: 'morning'
        }
      }

      const result = validateReassuranceResponse(input)
      expect(result.success).toBe(true)
    })

    it('should reject negative baby age', () => {
      const input = {
        content: 'Test content',
        context: {
          babyAge: -1,
          timeOfDay: 'morning'
        }
      }

      const result = validateReassuranceResponse(input)
      expect(result.success).toBe(false)
    })
  })
})

describe('Data Transformations', () => {
  describe('transformBabyRow', () => {
    it('should transform database row to BabyProfile', () => {
      const row = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        name: 'Emma',
        birth_date: '2024-01-15',
        feeding_type: 'breast' as const,
        created_at: '2024-01-15T10:00:00Z',
        updated_at: '2024-01-15T10:00:00Z'
      }

      const profile = transformBabyRow(row)
      expect(profile.id).toBe(row.id)
      expect(profile.name).toBe('Emma')
      expect(profile.birthDate).toBeInstanceOf(Date)
      expect(profile.feedingType).toBe('breast')
    })

    it('should handle null optional fields', () => {
      const row = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        name: null,
        birth_date: '2024-01-15',
        feeding_type: null,
        created_at: '2024-01-15T10:00:00Z',
        updated_at: '2024-01-15T10:00:00Z'
      }

      const profile = transformBabyRow(row)
      expect(profile.name).toBeUndefined()
      expect(profile.feedingType).toBeUndefined()
    })
  })

  describe('transformMomentRow', () => {
    it('should transform database row to MomentLog', () => {
      const row = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        baby_id: '123e4567-e89b-12d3-a456-426614174001',
        user_id: '123e4567-e89b-12d3-a456-426614174002',
        category: 'feed' as const,
        preset_id: 'feed_1',
        text_snapshot: 'Feeding felt harder than usual today',
        timestamp: '2024-01-15T10:00:00Z',
        created_at: '2024-01-15T10:00:00Z'
      }

      const moment = transformMomentRow(row)
      expect(moment.id).toBe(row.id)
      expect(moment.category).toBe('feed')
      expect(moment.textSnapshot).toBe('Feeding felt harder than usual today')
      expect(moment.timestamp).toBeInstanceOf(Date)
    })
  })

  describe('transformPresetSentenceRow', () => {
    it('should transform database row to PresetSentence', () => {
      const row = {
        id: 'feed_1',
        category: 'feed' as const,
        text: 'Feeding felt harder than usual today',
        display_order: 1,
        created_at: '2024-01-15T10:00:00Z'
      }

      const sentence = transformPresetSentenceRow(row)
      expect(sentence.id).toBe('feed_1')
      expect(sentence.category).toBe('feed')
      expect(sentence.text).toBe('Feeding felt harder than usual today')
      expect(sentence.displayOrder).toBe(1)
    })
  })
})

describe('Utility Functions', () => {
  describe('calculateBabyAgeDays', () => {
    it('should calculate correct age in days', () => {
      const birthDate = new Date()
      birthDate.setDate(birthDate.getDate() - 30)

      const ageDays = calculateBabyAgeDays(birthDate)
      expect(ageDays).toBe(30)
    })

    it('should return 0 for today', () => {
      const birthDate = new Date()
      const ageDays = calculateBabyAgeDays(birthDate)
      expect(ageDays).toBe(0)
    })
  })

  describe('calculateBabyAgeWeeks', () => {
    it('should calculate correct age in weeks', () => {
      const birthDate = new Date()
      birthDate.setDate(birthDate.getDate() - 21)

      const ageWeeks = calculateBabyAgeWeeks(birthDate)
      expect(ageWeeks).toBe(3)
    })
  })

  describe('getTimeOfDay', () => {
    it('should return morning for 8am', () => {
      const date = new Date('2024-01-15T08:00:00')
      expect(getTimeOfDay(date)).toBe('morning')
    })

    it('should return afternoon for 2pm', () => {
      const date = new Date('2024-01-15T14:00:00')
      expect(getTimeOfDay(date)).toBe('afternoon')
    })

    it('should return evening for 7pm', () => {
      const date = new Date('2024-01-15T19:00:00')
      expect(getTimeOfDay(date)).toBe('evening')
    })

    it('should return night for 11pm', () => {
      const date = new Date('2024-01-15T23:00:00')
      expect(getTimeOfDay(date)).toBe('night')
    })
  })
})
