/**
 * Basic setup test to verify project configuration
 * Feature: havenly-mvp, Setup Validation
 */

import { calculateBabyAge, formatBabyAge, getTimeOfDay, isValidEmail, isValidBirthDate } from '@/lib/utils'

describe('Project Setup Validation', () => {
  test('should have working TypeScript configuration', () => {
    const testString: string = 'Hello Havenly'
    expect(typeof testString).toBe('string')
    expect(testString).toBe('Hello Havenly')
  })

  test('should have working utility functions', () => {
    // Test baby age calculation
    const today = new Date()
    const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000)
    expect(calculateBabyAge(yesterday)).toBe(1)

    // Test age formatting
    expect(formatBabyAge(1)).toBe('1 day old')
    expect(formatBabyAge(7)).toBe('1 week old')

    // Test time of day function
    const timeOfDay = getTimeOfDay()
    expect(['morning', 'afternoon', 'evening', 'night']).toContain(timeOfDay)

    // Test email validation
    expect(isValidEmail('test@example.com')).toBe(true)
    expect(isValidEmail('invalid-email')).toBe(false)

    // Test birth date validation
    const validDate = new Date()
    validDate.setDate(validDate.getDate() - 30) // 30 days ago
    expect(isValidBirthDate(validDate)).toBe(true)

    const futureDate = new Date()
    futureDate.setDate(futureDate.getDate() + 1) // Tomorrow
    expect(isValidBirthDate(futureDate)).toBe(false)
  })

  test('should have fast-check available for property testing', () => {
    const fc = require('fast-check')
    expect(fc).toBeDefined()
    expect(typeof fc.integer).toBe('function')
    expect(typeof fc.string).toBe('function')
  })
})