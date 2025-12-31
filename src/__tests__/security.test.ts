// Mock Upstash modules before importing security
jest.mock('@upstash/ratelimit', () => ({
  Ratelimit: jest.fn().mockImplementation(() => ({
    limit: jest.fn().mockResolvedValue({ success: true, remaining: 10, reset: Date.now() + 60000 }),
  })),
}))

jest.mock('@upstash/redis', () => ({
  Redis: {
    fromEnv: jest.fn().mockReturnValue({}),
  },
}))

import { 
  sanitizeInput, 
  isValidEmail, 
  hashSensitiveData,
  checkRateLimit,
  rateLimits 
} from '@/lib/security'

describe('Security utilities', () => {
  describe('sanitizeInput', () => {
    it('should remove HTML tags', () => {
      expect(sanitizeInput('<script>alert("xss")</script>test')).toBe('test')
      expect(sanitizeInput('Hello <b>world</b>')).toBe('Hello world')
    })

    it('should remove javascript protocols', () => {
      expect(sanitizeInput('javascript:alert("xss")')).toBe('')
      expect(sanitizeInput('JAVASCRIPT:alert("xss")')).toBe('')
    })

    it('should remove event handlers', () => {
      expect(sanitizeInput('onclick=alert("xss")')).toBe('')
      expect(sanitizeInput('onload=malicious()')).toBe('')
    })

    it('should trim whitespace', () => {
      expect(sanitizeInput('  test  ')).toBe('test')
    })
  })

  describe('isValidEmail', () => {
    it('should validate correct email formats', () => {
      expect(isValidEmail('test@example.com')).toBe(true)
      expect(isValidEmail('user.name@domain.co.uk')).toBe(true)
    })

    it('should reject invalid email formats', () => {
      expect(isValidEmail('invalid-email')).toBe(false)
      expect(isValidEmail('@domain.com')).toBe(false)
      expect(isValidEmail('user@')).toBe(false)
    })

    it('should reject overly long emails', () => {
      const longEmail = 'a'.repeat(250) + '@example.com'
      expect(isValidEmail(longEmail)).toBe(false)
    })
  })

  describe('hashSensitiveData', () => {
    it('should produce consistent hashes', async () => {
      const data = 'sensitive information'
      const hash1 = await hashSensitiveData(data)
      const hash2 = await hashSensitiveData(data)
      expect(hash1).toBe(hash2)
    })

    it('should produce different hashes for different data', async () => {
      const hash1 = await hashSensitiveData('data1')
      const hash2 = await hashSensitiveData('data2')
      expect(hash1).not.toBe(hash2)
    })
  })

  describe('checkRateLimit', () => {
    it('should allow requests within limit', () => {
      const result = checkRateLimit('test-user', { requests: 5, window: 60000 })
      expect(result.allowed).toBe(true)
      expect(result.remaining).toBe(4)
    })

    it('should block requests exceeding limit', () => {
      const identifier = 'test-user-2'
      const limit = { requests: 2, window: 60000 }
      
      // First two requests should be allowed
      expect(checkRateLimit(identifier, limit).allowed).toBe(true)
      expect(checkRateLimit(identifier, limit).allowed).toBe(true)
      
      // Third request should be blocked
      expect(checkRateLimit(identifier, limit).allowed).toBe(false)
    })
  })
})