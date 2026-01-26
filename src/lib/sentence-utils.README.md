# Sentence Management Utilities

This module provides utilities for managing preset sentences in the Havenly MVP, ensuring all sentences follow emotional safety guidelines.

## Overview

The sentence utilities help maintain Havenly's core philosophy of providing calming, validating support to first-time parents. All sentences must:

- Use first-person language (I, my, me)
- Validate parental emotions
- Avoid shaming, comparing, or anxiety-inducing language
- Be between 10-200 characters
- Follow one of four categories: feed, sleep, cry, uncertain

## Key Functions

### Validation

#### `validateSentenceContent(text: string)`

Validates that a sentence follows emotional safety guidelines.

```typescript
const result = validateSentenceContent("I'm feeling overwhelmed today")
// { isValid: true }

const result2 = validateSentenceContent("I should do better")
// { isValid: false, error: "Sentence contains forbidden language..." }
```

**Forbidden patterns:**
- Shaming: should, must, bad, wrong, failure
- Comparing: average, normal, typical, other babies
- Anxiety-inducing: panic, alarm, always, never
- Medical: diagnose, abnormal, disorder

#### `validatePresetSentenceObject(sentence: PresetSentence)`

Validates a complete preset sentence object including content, category, and display order.

#### `validateSentenceCollection(sentences: PresetSentence[])`

Validates an entire collection of sentences, checking:
- Each sentence follows content guidelines
- Each category has 5-7 sentences (recommended)
- Returns errors and warnings

### Formatting

#### `formatSentence(text: string)`

Formats a sentence for consistent display:
- Capitalizes first letter
- Adds period if missing
- Trims whitespace

```typescript
formatSentence("my baby is crying")
// "My baby is crying."
```

### Organization

#### `sortSentencesByOrder(sentences: PresetSentence[])`

Sorts sentences by their display order.

#### `filterSentencesByCategory(sentences: PresetSentence[], category: MomentCategory)`

Filters sentences to a specific category.

#### `getSentencesForCategory(sentences: PresetSentence[], category: MomentCategory)`

Gets sentences for a category, filtered and sorted.

```typescript
const feedSentences = getSentencesForCategory(allSentences, 'feed')
// Returns only feed sentences, sorted by displayOrder
```

### Category Management

#### `validateCategoryCount(sentences: PresetSentence[], category: MomentCategory)`

Checks if a category has the recommended 5-7 sentences.

```typescript
const result = validateCategoryCount(sentences, 'feed')
// { isValid: true, count: 6, message: "Category 'feed' has 6 sentences..." }
```

## Usage Examples

### Validating New Sentences

```typescript
import { validateSentenceContent, formatSentence } from '@/lib/sentence-utils'

// Validate and format user input
const userInput = "i'm feeling overwhelmed"
const formatted = formatSentence(userInput)
const validation = validateSentenceContent(formatted)

if (validation.isValid) {
  // Save to database
} else {
  console.error(validation.error)
}
```

### Retrieving Sentences for Display

```typescript
import { getSentencesForCategory } from '@/lib/sentence-utils'

// Get sentences for a specific category
const feedSentences = getSentencesForCategory(allSentences, 'feed')

// Display in UI
feedSentences.forEach(sentence => {
  console.log(sentence.text)
})
```

### Validating Sentence Library

```typescript
import { validateSentenceCollection } from '@/lib/sentence-utils'

const validation = validateSentenceCollection(allSentences)

if (!validation.isValid) {
  console.error('Errors:', validation.errors)
}

if (validation.warnings.length > 0) {
  console.warn('Warnings:', validation.warnings)
}
```

## Requirements Addressed

- **4.5**: Ensures all sentences use first-person, validating language
- **4.6**: Validates that sentences never include shaming, comparing, or anxiety-inducing language
- **12.5**: Prevents language that suggests inadequacy or failure

## Testing

Comprehensive tests are available in `src/__tests__/sentence-utils.test.ts` covering:
- Content validation
- Formatting
- Sorting and filtering
- Category management
- Collection validation
