// Main exports for Havenly MVP data layer

// Database service
export { DatabaseService } from './database'

// Supabase client
export { supabase } from './supabase'

// Validation utilities
export {
  validateBabyProfile,
  validateBabyProfileInput,
  validateEventLog,
  validateEventLogInput,
  validateUser,
  validateUserInput,
  validateBabyAccess,
  validateReassuranceResponse,
  validateReassuranceMetadata,
  isValidEmail,
  isValidUUID,
  isValidBirthDate,
  calculateBabyAge,
  formatValidationError,
  transformDatabaseRowToBabyProfile,
  transformDatabaseRowToEventLog,
  transformDatabaseRowToUser,
  transformDatabaseRowToBabyAccess,
  type ValidationResult
} from './validation'

// Sentence utilities
export {
  validateSentenceContent,
  formatSentence,
  sortSentencesByOrder,
  filterSentencesByCategory,
  getSentencesForCategory,
  validatePresetSentenceObject,
  validateCategoryCount,
  validateSentenceCollection
} from './sentence-utils'

// All types
export * from '@/types'