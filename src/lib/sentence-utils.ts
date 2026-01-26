/**
 * Sentence Management Utilities
 * 
 * Helper functions for managing preset sentences including validation,
 * formatting, and ordering according to Havenly's emotional safety guidelines.
 * 
 * Requirements: 4.5, 4.6
 */

import type { PresetSentence, MomentCategory } from '@/types'

/**
 * Forbidden words and phrases that create anxiety or shame
 * Based on Requirements 4.6 and 12.5
 * 
 * Note: Some words like "worried" are allowed when expressing the parent's
 * own feelings (first-person), but forbidden in prescriptive contexts
 */
const FORBIDDEN_PATTERNS = [
  // Shaming language
  /\b(should|shouldn't|must|ought to|supposed to)\b/i,
  /\b(bad|wrong|failure|failed|failing)\b/i,
  /\b(inadequate|insufficient)\b/i,
  
  // Comparing language
  /\b(average|normal|typical|usual)\b/i,
  /\b(other (babies|parents|mothers))\b/i,
  /\b(compared to|versus|vs\.?)\b/i,
  
  // Anxiety-inducing language (in prescriptive contexts)
  /\b(panic|alarm)\b/i,
  /\b(always|never|every time)\b/i,
  
  // Medical/diagnostic language
  /\b(diagnose|diagnosis|disorder|condition|syndrome)\b/i,
  /\b(abnormal|irregular)\b/i,
]

/**
 * Validate that a sentence follows Havenly's emotional safety guidelines
 * 
 * Ensures sentences:
 * - Use first-person language
 * - Validate parental emotions
 * - Avoid shaming, comparing, or anxiety-inducing language
 * 
 * @param text - The sentence text to validate
 * @returns Object with isValid flag and optional error message
 */
export function validateSentenceContent(text: string): {
  isValid: boolean
  error?: string
} {
  // Check for forbidden patterns
  for (const pattern of FORBIDDEN_PATTERNS) {
    if (pattern.test(text)) {
      return {
        isValid: false,
        error: `Sentence contains forbidden language: "${text.match(pattern)?.[0]}". Avoid shaming, comparing, or anxiety-inducing words.`
      }
    }
  }
  
  // Check for first-person language (should contain "I" or "my")
  const hasFirstPerson = /\b(I|I'm|my|me)\b/i.test(text)
  if (!hasFirstPerson) {
    return {
      isValid: false,
      error: 'Sentence must use first-person language (I, my, me) to validate parental emotions.'
    }
  }
  
  // Check length constraints
  if (text.length < 10) {
    return {
      isValid: false,
      error: 'Sentence must be at least 10 characters long.'
    }
  }
  
  if (text.length > 200) {
    return {
      isValid: false,
      error: 'Sentence must be 200 characters or less.'
    }
  }
  
  return { isValid: true }
}

/**
 * Format a sentence for display
 * Ensures consistent capitalization and punctuation
 * 
 * @param text - The sentence text to format
 * @returns Formatted sentence text
 */
export function formatSentence(text: string): string {
  // Trim whitespace
  let formatted = text.trim()
  
  // Ensure first letter is capitalized
  if (formatted.length > 0) {
    formatted = formatted.charAt(0).toUpperCase() + formatted.slice(1)
  }
  
  // Ensure sentence ends with appropriate punctuation
  const lastChar = formatted.charAt(formatted.length - 1)
  if (!['.', '!', '?'].includes(lastChar)) {
    formatted += '.'
  }
  
  return formatted
}

/**
 * Sort sentences by display order
 * 
 * @param sentences - Array of preset sentences
 * @returns Sorted array of sentences
 */
export function sortSentencesByOrder(sentences: PresetSentence[]): PresetSentence[] {
  return [...sentences].sort((a, b) => a.displayOrder - b.displayOrder)
}

/**
 * Filter sentences by category
 * 
 * @param sentences - Array of preset sentences
 * @param category - Moment category to filter by
 * @returns Filtered array of sentences for the specified category
 */
export function filterSentencesByCategory(
  sentences: PresetSentence[],
  category: MomentCategory
): PresetSentence[] {
  return sentences.filter(s => s.category === category)
}

/**
 * Get sentences for a category, sorted by display order
 * 
 * @param sentences - Array of preset sentences
 * @param category - Moment category
 * @returns Sorted sentences for the specified category
 */
export function getSentencesForCategory(
  sentences: PresetSentence[],
  category: MomentCategory
): PresetSentence[] {
  const filtered = filterSentencesByCategory(sentences, category)
  return sortSentencesByOrder(filtered)
}

/**
 * Validate a complete preset sentence object
 * 
 * @param sentence - Preset sentence to validate
 * @returns Object with isValid flag and optional error message
 */
export function validatePresetSentenceObject(sentence: PresetSentence): {
  isValid: boolean
  error?: string
} {
  // Validate content
  const contentValidation = validateSentenceContent(sentence.text)
  if (!contentValidation.isValid) {
    return contentValidation
  }
  
  // Validate display order
  if (sentence.displayOrder < 1) {
    return {
      isValid: false,
      error: 'Display order must be a positive integer.'
    }
  }
  
  // Validate category
  const validCategories: MomentCategory[] = ['feed', 'sleep', 'cry', 'uncertain']
  if (!validCategories.includes(sentence.category)) {
    return {
      isValid: false,
      error: `Invalid category. Must be one of: ${validCategories.join(', ')}`
    }
  }
  
  return { isValid: true }
}

/**
 * Check if a sentence collection has the recommended count (5-7 per category)
 * 
 * @param sentences - Array of preset sentences
 * @param category - Moment category to check
 * @returns Object with isValid flag and count information
 */
export function validateCategoryCount(
  sentences: PresetSentence[],
  category: MomentCategory
): {
  isValid: boolean
  count: number
  message?: string
} {
  const categorySentences = filterSentencesByCategory(sentences, category)
  const count = categorySentences.length
  
  if (count < 5) {
    return {
      isValid: false,
      count,
      message: `Category "${category}" has only ${count} sentences. Recommended: 5-7 sentences.`
    }
  }
  
  if (count > 7) {
    return {
      isValid: false,
      count,
      message: `Category "${category}" has ${count} sentences. Recommended: 5-7 sentences.`
    }
  }
  
  return {
    isValid: true,
    count,
    message: `Category "${category}" has ${count} sentences (within recommended range).`
  }
}

/**
 * Validate all sentences in a collection
 * 
 * @param sentences - Array of preset sentences to validate
 * @returns Object with validation results
 */
export function validateSentenceCollection(sentences: PresetSentence[]): {
  isValid: boolean
  errors: string[]
  warnings: string[]
} {
  const errors: string[] = []
  const warnings: string[] = []
  
  // Validate each sentence
  sentences.forEach((sentence, index) => {
    const validation = validatePresetSentenceObject(sentence)
    if (!validation.isValid) {
      errors.push(`Sentence ${index + 1} (${sentence.id}): ${validation.error}`)
    }
  })
  
  // Check category counts
  const categories: MomentCategory[] = ['feed', 'sleep', 'cry', 'uncertain']
  categories.forEach(category => {
    const countValidation = validateCategoryCount(sentences, category)
    if (!countValidation.isValid) {
      warnings.push(countValidation.message!)
    }
  })
  
  return {
    isValid: errors.length === 0,
    errors,
    warnings
  }
}
