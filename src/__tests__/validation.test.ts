import {
  validateBabyProfileInput,
  validateEventLogInput,
  validateUser,
  isValidEmail,
  isValidUUID,
  calculateBabyAge,
  transformDatabaseRowToBabyProfile
} from '../lib/validation'

describe('Validation Functions', () => {
  describe('validateBabyProfileInput', () => {
    it('should validate valid baby profile input', () => {
      const validInput = {
        name: 'Emma',
        birthDate: new Date('2024-10-01'),
        feedingType: 'breast' as const
      }

      const result = validateBabyProfileInput(validInput)
      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data.name).toBe('Emma')
        expect(result.data.feedingType).toBe('breast')
      }
    })

    it('should reject future birth dates', () => {
      const futureDate = new Date()
      futureDate.setFullYear(futureDate.getFullYear() + 1) // 1 year in the future
      
      const invalidInput = {
        birthDate: futureDate,
        feedingType: 'breast' as const
      }

      const result = validateBabyProfileInput(invalidInput)
      expect(result.success).toBe(false)
    })

    it('should accept minimal valid input (birth date only)', () => {
      const minimalInput = {
        birthDate: new Date('2024-10-01')
      }

      const result = validateBabyProfileInput(minimalInput)
      expect(result.success).toBe(true)
    })
  })

  describe('validateEventLogInput', () => {
    it('should validate valid event input', () => {
      const validInput = {
        babyId: '550e8400-e29b-41d4-a716-446655440001',
        userId: '550e8400-e29b-41d4-a716-446655440002',
        type: 'feed' as const,
        metadata: { notes: 'test' }
      }

      const result = validateEventLogInput(validInput)
      expect(result.success).toBe(true)
    })

    it('should reject invalid UUIDs', () => {
      const invalidInput = {
        babyId: 'invalid-uuid',
        userId: '550e8400-e29b-41d4-a716-446655440002',
        type: 'feed' as const
      }

      const result = validateEventLogInput(invalidInput)
      expect(result.success).toBe(false)
    })
  })

  describe('utility functions', () => {
    it('should validate email addresses correctly', () => {
      expect(isValidEmail('test@example.com')).toBe(true)
      expect(isValidEmail('invalid-email')).toBe(false)
    })

    it('should validate UUIDs correctly', () => {
      expect(isValidUUID('550e8400-e29b-41d4-a716-446655440001')).toBe(true)
      expect(isValidUUID('invalid-uuid')).toBe(false)
    })

    it('should calculate baby age correctly', () => {
      const birthDate = new Date()
      birthDate.setDate(birthDate.getDate() - 30) // 30 days ago
      
      const age = calculateBabyAge(birthDate)
      expect(age).toBeGreaterThanOrEqual(29)
      expect(age).toBeLessThanOrEqual(31)
    })
  })

  describe('database row transformations', () => {
    it('should transform database row to baby profile', () => {
      const dbRow = {
        id: '550e8400-e29b-41d4-a716-446655440001',
        name: 'Emma',
        birth_date: '2024-10-01',
        feeding_type: 'breast',
        created_at: '2024-10-01T00:00:00Z',
        updated_at: '2024-10-01T00:00:00Z'
      }

      const profile = transformDatabaseRowToBabyProfile(dbRow)
      expect(profile.id).toBe(dbRow.id)
      expect(profile.name).toBe('Emma')
      expect(profile.feedingType).toBe('breast')
      expect(profile.birthDate).toBeInstanceOf(Date)
    })
  })
})