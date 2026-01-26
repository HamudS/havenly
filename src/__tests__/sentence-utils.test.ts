/**
 * Tests for Sentence Management Utilities
 * 
 * Validates sentence formatting, validation, and ordering logic
 */

import {
  validateSentenceContent,
  formatSentence,
  sortSentencesByOrder,
  filterSentencesByCategory,
  getSentencesForCategory,
  validatePresetSentenceObject,
  validateCategoryCount,
  validateSentenceCollection
} from '@/lib/sentence-utils'
import type { PresetSentence } from '@/types'

describe('Sentence Management Utilities', () => {
  describe('validateSentenceContent', () => {
    it('should accept valid first-person sentences', () => {
      const result = validateSentenceContent("I'm feeling overwhelmed today")
      expect(result.isValid).toBe(true)
      expect(result.error).toBeUndefined()
    })

    it('should accept sentences with "my"', () => {
      const result = validateSentenceContent("My baby didn't nap when I expected")
      expect(result.isValid).toBe(true)
    })

    it('should reject sentences without first-person language', () => {
      const result = validateSentenceContent("The baby is crying")
      expect(result.isValid).toBe(false)
      expect(result.error).toContain('first-person')
    })

    it('should reject sentences with shaming language', () => {
      const shamingWords = ['should', 'must', 'bad', 'wrong', 'failure']
      
      shamingWords.forEach(word => {
        const result = validateSentenceContent(`I ${word} do better`)
        expect(result.isValid).toBe(false)
        expect(result.error).toContain('forbidden language')
      })
    })

    it('should reject sentences with comparing language', () => {
      const comparingPhrases = [
        "I'm not average",
        "My baby is not normal",
        "Compared to other babies"
      ]
      
      comparingPhrases.forEach(phrase => {
        const result = validateSentenceContent(phrase)
        expect(result.isValid).toBe(false)
        expect(result.error).toContain('forbidden language')
      })
    })

    it('should reject sentences that are too short', () => {
      const result = validateSentenceContent("I'm sad")
      expect(result.isValid).toBe(false)
      expect(result.error).toContain('at least 10 characters')
    })

    it('should reject sentences that are too long', () => {
      const longText = "I " + "feel overwhelmed ".repeat(20)
      const result = validateSentenceContent(longText)
      expect(result.isValid).toBe(false)
      expect(result.error).toContain('200 characters or less')
    })
  })

  describe('formatSentence', () => {
    it('should capitalize first letter', () => {
      const result = formatSentence("my baby is crying")
      expect(result.charAt(0)).toBe('M')
    })

    it('should add period if missing', () => {
      const result = formatSentence("I'm feeling overwhelmed")
      expect(result.endsWith('.')).toBe(true)
    })

    it('should not add period if punctuation exists', () => {
      const result1 = formatSentence("I'm feeling overwhelmed!")
      expect(result1.endsWith('!')).toBe(true)
      
      const result2 = formatSentence("Is my baby okay?")
      expect(result2.endsWith('?')).toBe(true)
    })

    it('should trim whitespace', () => {
      const result = formatSentence("  I'm feeling overwhelmed  ")
      expect(result).toBe("I'm feeling overwhelmed.")
    })
  })

  describe('sortSentencesByOrder', () => {
    it('should sort sentences by display order', () => {
      const sentences: PresetSentence[] = [
        { id: 'feed_3', category: 'feed', text: 'Third', displayOrder: 3 },
        { id: 'feed_1', category: 'feed', text: 'First', displayOrder: 1 },
        { id: 'feed_2', category: 'feed', text: 'Second', displayOrder: 2 }
      ]
      
      const sorted = sortSentencesByOrder(sentences)
      
      expect(sorted[0].displayOrder).toBe(1)
      expect(sorted[1].displayOrder).toBe(2)
      expect(sorted[2].displayOrder).toBe(3)
    })

    it('should not mutate original array', () => {
      const sentences: PresetSentence[] = [
        { id: 'feed_2', category: 'feed', text: 'Second', displayOrder: 2 },
        { id: 'feed_1', category: 'feed', text: 'First', displayOrder: 1 }
      ]
      
      const original = [...sentences]
      sortSentencesByOrder(sentences)
      
      expect(sentences).toEqual(original)
    })
  })

  describe('filterSentencesByCategory', () => {
    const sentences: PresetSentence[] = [
      { id: 'feed_1', category: 'feed', text: 'Feeding text', displayOrder: 1 },
      { id: 'sleep_1', category: 'sleep', text: 'Sleep text', displayOrder: 1 },
      { id: 'feed_2', category: 'feed', text: 'Feeding text 2', displayOrder: 2 }
    ]

    it('should filter sentences by category', () => {
      const feedSentences = filterSentencesByCategory(sentences, 'feed')
      
      expect(feedSentences).toHaveLength(2)
      expect(feedSentences.every(s => s.category === 'feed')).toBe(true)
    })

    it('should return empty array for category with no sentences', () => {
      const crySentences = filterSentencesByCategory(sentences, 'cry')
      
      expect(crySentences).toHaveLength(0)
    })
  })

  describe('getSentencesForCategory', () => {
    it('should return filtered and sorted sentences', () => {
      const sentences: PresetSentence[] = [
        { id: 'feed_3', category: 'feed', text: 'Third', displayOrder: 3 },
        { id: 'sleep_1', category: 'sleep', text: 'Sleep', displayOrder: 1 },
        { id: 'feed_1', category: 'feed', text: 'First', displayOrder: 1 },
        { id: 'feed_2', category: 'feed', text: 'Second', displayOrder: 2 }
      ]
      
      const result = getSentencesForCategory(sentences, 'feed')
      
      expect(result).toHaveLength(3)
      expect(result[0].displayOrder).toBe(1)
      expect(result[1].displayOrder).toBe(2)
      expect(result[2].displayOrder).toBe(3)
    })
  })

  describe('validatePresetSentenceObject', () => {
    it('should validate a complete valid sentence', () => {
      const sentence: PresetSentence = {
        id: 'feed_1',
        category: 'feed',
        text: "I'm feeling overwhelmed by feeding",
        displayOrder: 1
      }
      
      const result = validatePresetSentenceObject(sentence)
      expect(result.isValid).toBe(true)
    })

    it('should reject sentence with invalid display order', () => {
      const sentence: PresetSentence = {
        id: 'feed_1',
        category: 'feed',
        text: "I'm feeling overwhelmed",
        displayOrder: 0
      }
      
      const result = validatePresetSentenceObject(sentence)
      expect(result.isValid).toBe(false)
      expect(result.error).toContain('positive integer')
    })

    it('should reject sentence with invalid category', () => {
      const sentence = {
        id: 'invalid_1',
        category: 'invalid' as any,
        text: "I'm feeling overwhelmed",
        displayOrder: 1
      }
      
      const result = validatePresetSentenceObject(sentence)
      expect(result.isValid).toBe(false)
      expect(result.error).toContain('Invalid category')
    })
  })

  describe('validateCategoryCount', () => {
    it('should validate category with 5-7 sentences', () => {
      const sentences: PresetSentence[] = Array.from({ length: 6 }, (_, i) => ({
        id: `feed_${i + 1}`,
        category: 'feed',
        text: `I'm feeling overwhelmed ${i + 1}`,
        displayOrder: i + 1
      }))
      
      const result = validateCategoryCount(sentences, 'feed')
      
      expect(result.isValid).toBe(true)
      expect(result.count).toBe(6)
    })

    it('should warn about too few sentences', () => {
      const sentences: PresetSentence[] = Array.from({ length: 3 }, (_, i) => ({
        id: `feed_${i + 1}`,
        category: 'feed',
        text: `I'm feeling overwhelmed ${i + 1}`,
        displayOrder: i + 1
      }))
      
      const result = validateCategoryCount(sentences, 'feed')
      
      expect(result.isValid).toBe(false)
      expect(result.count).toBe(3)
      expect(result.message).toContain('only 3 sentences')
    })

    it('should warn about too many sentences', () => {
      const sentences: PresetSentence[] = Array.from({ length: 10 }, (_, i) => ({
        id: `feed_${i + 1}`,
        category: 'feed',
        text: `I'm feeling overwhelmed ${i + 1}`,
        displayOrder: i + 1
      }))
      
      const result = validateCategoryCount(sentences, 'feed')
      
      expect(result.isValid).toBe(false)
      expect(result.count).toBe(10)
      expect(result.message).toContain('10 sentences')
    })
  })

  describe('validateSentenceCollection', () => {
    it('should validate a complete valid collection', () => {
      const sentences: PresetSentence[] = [
        { id: 'feed_1', category: 'feed', text: "I'm feeling overwhelmed by feeding", displayOrder: 1 },
        { id: 'feed_2', category: 'feed', text: "My baby seems fussy after feeding", displayOrder: 2 },
        { id: 'feed_3', category: 'feed', text: "I felt feeding was harder today", displayOrder: 3 },
        { id: 'feed_4', category: 'feed', text: "I feel exhausted from feeding", displayOrder: 4 },
        { id: 'feed_5', category: 'feed', text: "I'm taking longer to feed than I thought", displayOrder: 5 }
      ]
      
      const result = validateSentenceCollection(sentences)
      
      expect(result.isValid).toBe(true)
      expect(result.errors).toHaveLength(0)
    })

    it('should collect errors from invalid sentences', () => {
      const sentences: PresetSentence[] = [
        { id: 'feed_1', category: 'feed', text: "Too short", displayOrder: 1 },
        { id: 'feed_2', category: 'feed', text: "I should do better", displayOrder: 2 }
      ]
      
      const result = validateSentenceCollection(sentences)
      
      expect(result.isValid).toBe(false)
      expect(result.errors.length).toBeGreaterThan(0)
    })

    it('should collect warnings about category counts', () => {
      const sentences: PresetSentence[] = [
        { id: 'feed_1', category: 'feed', text: "I'm feeling overwhelmed", displayOrder: 1 },
        { id: 'feed_2', category: 'feed', text: "My baby is fussy", displayOrder: 2 }
      ]
      
      const result = validateSentenceCollection(sentences)
      
      expect(result.warnings.length).toBeGreaterThan(0)
      expect(result.warnings.some(w => w.includes('only 2 sentences'))).toBe(true)
    })
  })
})
