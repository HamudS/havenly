/**
 * Baby Setup Validation Tests
 * Tests the validation logic for baby setup
 */

import { validateBabyProfileInput } from '@/lib/validation'

describe('Baby Setup Validation', () => {
  describe('validateBabyProfileInput', () => {
    it('should accept valid baby data with all fields', () => {
      const result = validateBabyProfileInput({
        name: 'Test Baby',
        birthDate: new Date('2024-01-01'),
        feedingType: 'breast',
      })
      
      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data.name).toBe('Test Baby')
        expect(result.data.feedingType).toBe('breast')
      }
    })

    it('should accept valid baby data with only required fields', () => {
      const result = validateBabyProfileInput({
        birthDate: new Date('2024-01-01'),
      })
      
      expect(result.success).toBe(true)
    })

    it('should accept baby data with string date', () => {
      const result = validateBabyProfileInput({
        name: 'Test Baby',
        birthDate: '2024-01-01',
      })
      
      expect(result.success).toBe(true)
    })

    it('should reject future birth dates', () => {
      const futureDate = new Date()
      futureDate.setFullYear(futureDate.getFullYear() + 1)
      
      const result = validateBabyProfileInput({
        name: 'Test Baby',
        birthDate: futureDate,
      })
      
      expect(result.success).toBe(false)
    })

    it('should reject names that are too long', () => {
      const result = validateBabyProfileInput({
        name: 'A'.repeat(100), // Too long (max 50)
        birthDate: new Date('2024-01-01'),
      })
      
      expect(result.success).toBe(false)
    })

    it('should reject empty names', () => {
      const result = validateBabyProfileInput({
        name: '',
        birthDate: new Date('2024-01-01'),
      })
      
      expect(result.success).toBe(false)
    })

    it('should accept valid feeding types', () => {
      const validTypes = ['breast', 'bottle', 'mixed']
      
      for (const feedingType of validTypes) {
        const result = validateBabyProfileInput({
          birthDate: new Date('2024-01-01'),
          feedingType: feedingType as 'breast' | 'bottle' | 'mixed',
        })
        
        expect(result.success).toBe(true)
      }
    })

    it('should reject invalid feeding types', () => {
      const result = validateBabyProfileInput({
        birthDate: new Date('2024-01-01'),
        feedingType: 'invalid' as any,
      })
      
      expect(result.success).toBe(false)
    })

    it('should handle undefined optional fields', () => {
      const result = validateBabyProfileInput({
        birthDate: new Date('2024-01-01'),
        name: undefined,
        feedingType: undefined,
      })
      
      expect(result.success).toBe(true)
    })
  })
})

describe('Baby Age Calculation', () => {
  it('should calculate baby age correctly', () => {
    const { calculateBabyAge } = require('@/lib/validation')
    
    const birthDate = new Date()
    birthDate.setDate(birthDate.getDate() - 30) // 30 days ago
    
    const age = calculateBabyAge(birthDate)
    
    expect(age).toBeGreaterThanOrEqual(29)
    expect(age).toBeLessThanOrEqual(31)
  })

  it('should return 0 for today', () => {
    const { calculateBabyAge } = require('@/lib/validation')
    
    const today = new Date()
    const age = calculateBabyAge(today)
    
    expect(age).toBeLessThanOrEqual(1)
  })
})
