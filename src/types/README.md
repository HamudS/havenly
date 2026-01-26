# TypeScript Data Models and Interfaces

This directory contains all TypeScript type definitions, schemas, and validation utilities for the Havenly MVP.

## Files

### `index.ts`
Main types export file containing:
- **Zod Schemas**: Validation schemas for all data types
- **TypeScript Interfaces**: Type definitions inferred from Zod schemas
- **Enums**: FeedingType, EventType, MomentCategory, UserRole, TimeOfDay, etc.
- **Core Types**:
  - `User` - User account information
  - `BabyProfile` - Baby profile with birth date, name, feeding type
  - `BabyAccess` - Multi-parent access control
  - `MomentLog` - Moment-based experience capture
  - `PresetSentence` - Pre-written sentences for moment capture
  - `EventLog` - Event-based logging (feeds, naps, cries)
  - `ReassuranceResponse` - AI-generated reassurance responses
  - `ReassuranceMetadata` - Metadata for reassurance tracking
- **Input Types**: Validation schemas for API inputs (without generated fields)

### `database.types.ts`
Supabase database type definitions:
- **Database Interface**: Complete TypeScript types for all database tables
- **Row Types**: Types for reading from database
- **Insert Types**: Types for inserting into database
- **Update Types**: Types for updating database records
- Matches the Supabase schema exactly for type-safe database operations

## Validation Utilities

### `src/lib/validation.utils.ts`
Validation helper functions:
- `validate<T>()` - Generic validation function using Zod schemas
- `validateBabyProfile()` - Validate baby profile input
- `validateMomentLog()` - Validate moment log input
- `validatePresetSentence()` - Validate preset sentence input
- `validateReassuranceResponse()` - Validate reassurance response input
- `validateEventLog()` - Validate event log input
- `validateUser()` - Validate user input
- `safeParse<T>()` - Safe parsing that returns null on error
- `formatValidationErrors()` - Format validation errors for API responses

### `src/lib/data-transforms.ts`
Data transformation utilities:
- **Transform Functions**: Convert database rows to application types
  - `transformBabyRow()` - Baby database row to BabyProfile
  - `transformMomentRow()` - Moment database row to MomentLog
  - `transformPresetSentenceRow()` - Preset sentence database row to PresetSentence
  - `transformEventRow()` - Event database row to EventLog
  - `transformUserRow()` - User database row to User
  - `transformBabyAccessRow()` - Baby access database row to BabyAccess
- **Insert Functions**: Convert application types to database insert format
  - `toBabyInsert()` - BabyProfile to database insert
  - `toMomentInsert()` - MomentLog to database insert
  - `toEventInsert()` - EventLog to database insert
- **Utility Functions**:
  - `calculateBabyAgeDays()` - Calculate baby age in days from birth date
  - `calculateBabyAgeWeeks()` - Calculate baby age in weeks from birth date
  - `getTimeOfDay()` - Get time of day from timestamp

## Supabase Client Configuration

### `src/lib/supabase.ts`
Browser-side Supabase client:
- Typed with `Database` interface for type-safe queries
- Singleton pattern to preserve PKCE code verifier
- Exports `createSupabaseClient()` and `supabase` singleton

### `src/lib/supabase-server.ts`
Server-side Supabase clients:
- `createSupabaseServerClient()` - For Server Components (read-only cookies)
- `createSupabaseServerActionClient()` - For Server Actions and Route Handlers (read/write cookies)
- `createSupabaseAdminClient()` - Admin client with service role key (bypasses RLS)
- All typed with `Database` interface for type-safe queries

## Usage Examples

### Validating Input
```typescript
import { validateBabyProfile } from '@/types'

const result = validateBabyProfile({
  birthDate: new Date('2024-01-15'),
  name: 'Emma',
  feedingType: 'breast'
})

if (result.success) {
  // Use result.data (typed as BabyProfileInput)
  console.log(result.data.name)
} else {
  // Handle validation errors
  console.error(result.errors)
}
```

### Transforming Database Rows
```typescript
import { transformBabyRow } from '@/types'

const supabase = createSupabaseClient()
const { data } = await supabase
  .from('babies')
  .select('*')
  .single()

if (data) {
  const baby = transformBabyRow(data)
  // baby is now typed as BabyProfile with Date objects
  console.log(baby.birthDate.toISOString())
}
```

### Type-Safe Database Queries
```typescript
import { createSupabaseClient } from '@/lib/supabase'

const supabase = createSupabaseClient()

// TypeScript knows the exact shape of the data
const { data, error } = await supabase
  .from('moments')
  .select('*')
  .eq('category', 'feed') // TypeScript validates 'feed' is a valid category
  .order('timestamp', { ascending: false })

// data is typed as Database['public']['Tables']['moments']['Row'][]
```

### Calculating Baby Age
```typescript
import { calculateBabyAgeDays, calculateBabyAgeWeeks } from '@/types'

const birthDate = new Date('2024-01-15')
const ageDays = calculateBabyAgeDays(birthDate)
const ageWeeks = calculateBabyAgeWeeks(birthDate)

console.log(`Baby is ${ageDays} days old (${ageWeeks} weeks)`)
```

## Requirements Validation

This implementation satisfies task 2.2 requirements:
- ✅ Define BabyProfile, MomentLog, PresetSentence, ReassuranceResponse interfaces matching database schema
- ✅ Implement data validation functions using Zod
- ✅ Create Supabase client configuration and type definitions
- ✅ Requirements: 2.1, 2.2, 3.1

## Testing

Tests are located in `src/__tests__/types-validation.test.ts` and cover:
- Data validation for all input types
- Data transformations from database rows
- Utility functions (age calculation, time of day)
- Edge cases and error handling
