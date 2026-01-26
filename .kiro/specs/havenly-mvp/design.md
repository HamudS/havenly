# Design Document: Havenly MVP

## Overview

Havenly is a web-based moment-based reassurance capture tool designed to reduce anxiety in first-time parents through pre-written sentence selection and immediate contextual emotional support. The system prioritizes emotional regulation over data analysis, using a minimal moment capture interface combined with intelligent AI reassurance to provide calming, age-appropriate support.

The core philosophy: **One moment → One reassurance**. Parents might log once per day, once every few days, or only during rough moments—and that's perfect.

The core architecture follows a mobile-first, server-side approach using Next.js with TypeScript, Supabase for data management, and server-side AI processing to ensure security and performance while maintaining the calming user experience that defines Havenly.

## Architecture

### System Architecture

```mermaid
graph TB
    A[Landing Page] --> B[Magic Link Auth]
    B --> C[Baby Setup]
    C --> D[Home Dashboard]
    D --> E[Moment Capture]
    D --> F[Secondary Reassurance]
    
    E --> G[Category Selection]
    G --> H[Sentence Selection]
    H --> I[Submit/Edit]
    I --> J[AI Reassurance]
    
    F --> J
    J --> K[Supabase Database]
    
    D --> L[History View]
    L --> K
    
    subgraph "Core Data Flow"
        K --> M[Context Provider]
        M --> J
    end
```

### Technology Stack

- **Frontend**: Next.js 14+ with App Router, TypeScript, Tailwind CSS
- **Backend**: Next.js API routes with server-side rendering
- **Database**: Supabase (PostgreSQL) with real-time subscriptions
- **Authentication**: Supabase Auth with magic link email authentication
- **AI Processing**: Server-side API calls (OpenAI/Anthropic) with minimal caching
- **Styling**: Tailwind CSS with custom design system for calming aesthetics

### Deployment Architecture

- **Hosting**: Vercel for seamless Next.js deployment
- **Database**: Supabase cloud with automatic backups
- **CDN**: Vercel Edge Network for global performance
- **Environment**: Separate staging and production environments

## Components and Interfaces

### Core Components

#### 1. Authentication System
- **MagicLinkAuth**: Handles email-based authentication flow
- **AuthGuard**: Protects authenticated routes
- **SessionManager**: Manages user sessions and token refresh

#### 2. Baby Profile Management
- **BabySetup**: Minimal onboarding form (birth date required, name/feeding optional)
- **BabyProfile**: Display and edit baby information
- **SharedAccess**: Multi-parent access to single baby profile

#### 3. Moment Capture Interface
- **HomeScreen**: Primary interface with "What just happened?" CTA
- **CategoryGrid**: Four moment categories (feeding, sleep, crying, uncertain)
- **SentenceBottomSheet**: Modal with 5-7 pre-written sentences per category
- **MomentInput**: Editable text field (optional editing)
- **SubmitButton**: One-tap submission

#### 4. Pre-Written Sentence Library
- **SentenceProvider**: Manages sentence library for each category
- **SentenceCard**: Tappable sentence selection component
- **Categories**:
  - **Feeding**: "Feeding felt harder than usual today", "I'm not sure if my baby is eating enough", "Breastfeeding is painful", "My baby seems fussy after feeding", "I'm worried about feeding schedules"
  - **Sleep**: "My baby didn't nap when I expected", "The nap was much shorter than usual", "Getting to sleep felt hard today", "Sleep feels inconsistent lately", "I'm not sure if this is okay"
  - **Crying**: "The crying feels overwhelming", "I don't know why my baby is crying", "Nothing seems to help", "I feel helpless when my baby cries", "The crying lasted longer than usual"
  - **Uncertain**: "Something feels off but I can't explain it", "I'm worried but don't know why", "Today just feels hard", "I don't know if I'm doing this right", "I need reassurance"

#### 5. AI Reassurance System
- **ReassuranceEngine**: Processes moments and generates contextual responses
- **ContextProvider**: Supplies baby age, moment category, selected sentence, and time of day to AI
- **ResponseGenerator**: Creates maternal, calming AI responses
- **CacheManager**: Minimal caching (error recovery only, never verbatim reuse)

#### 6. History and Review
- **HistoryView**: Simple chronological moment display
- **MomentCard**: Clean presentation of past moments with category and text
- **EmptyStates**: Gentle guidance for new users with minimal data

### Interface Specifications

#### UI Design System

**Color Palette (Consistent across all pages)**:
- **Primary**: `#a8c2b5` (Sage green) - main interactive elements
- **Background**: `#FAF9F7` (Warm off-white) - page backgrounds
- **Text Main**: `#4A4A4A` (Soft dark grey) - primary text
- **Text Muted**: `#757575` (Medium grey) - secondary text
- **Accent Light**: `#eef3f7` (Soft blue-grey) - card backgrounds
- **Secondary Sand**: `#E6DDD3` (Warm sand) - feature accents
- **Secondary Lavender**: `#C3B5E5` (Gentle lavender) - feature accents

**Typography**:
- **Font Family**: Inter (Google Fonts) for all text
- **Headings**: Font weights 600-700, generous line height
- **Body Text**: Font weight 400-500, relaxed line spacing
- **Button Text**: Font weight 600, tracking-tight

**Component Standards**:
- **Border Radius**: 1rem default, 2rem for cards, 3rem for hero elements
- **Shadows**: Soft, low-opacity shadows using primary color
- **Spacing**: Generous padding (6-8 units), comfortable gaps (4-6 units)
- **Touch Targets**: Minimum 44px height, 160px height for main action buttons
- **Transitions**: 200-300ms duration, ease-out timing

#### Page-Specific UI Components

**Landing Page**:
- Hero section with maternal imagery and core promise: "We help you make sense of moments"
- Three-column feature grid: Moment Capture, Immediate Reassurance, Gentle Support
- Sage green CTA button: "Join early access" with soft shadow
- Trust indicators: "Privacy first • Not medical advice"
- Warm, inviting copy that reduces anxiety from first interaction

**Authentication Page**:
- Floating sage green background elements with gentle animation
- Centered card with backdrop blur effect
- "Let's get you settled" - maternal, welcoming headline
- Email magic link form with sage green focus states
- "We'll take this one step at a time" - anxiety-reducing messaging

**Baby Setup Page**:
- Progress indicator: "1 of 3" with visual progress bar
- "Tell us a little about your baby" - gentle, non-demanding headline
- Optional name field with helper text: "This helps us speak more gently with you"
- Required birth date picker with calendar icon
- Three feeding type options: Breast (default selected), Formula, Mixed
- Partner sharing section with heart icon: "Share the load"
- Encouraging completion: "You're doing great. We'll handle the rest."

**Home Dashboard**:
- Welcome message: "What just happened?"
- Supportive subtext: "We're here to help you make sense of it"
- Primary action button: "What just happened?" (large, prominent)
- Secondary action button: "Is today okay?" (smaller, below primary)
- Recent moments timeline with category icons and timestamps
- Empty state guidance for new users with heart icon

**Category Selection Modal**:
- Bottom sheet with four category cards
- Each card: emoji icon + category name
- 🍼 Feeding moment
- 😴 Sleep / nap moment
- 😢 Crying / fussiness
- 🌱 Something feels off / I'm unsure
- Gentle close button (no pressure)

**Sentence Selection Bottom Sheet**:
- Category header with icon
- 5-7 tappable sentence cards
- Each sentence in first-person, validating language
- Tap to select → text appears in input field
- "Or write your own" option (minimal, not prominent)
- Submit button becomes active after selection

**Reassurance Page**:
- Header with back navigation and user context (name, baby age)
- "All is well" indicator with animated heart icon
- Main reassurance message with age-specific context
- Calming language: "Take a deep breath. This is common for babies at this age"
- Expandable "Why is this happening?" section with detailed explanation
- Single gentle suggestion card (optional)
- Final affirmation: "You're doing a great job."

**History/Log Page**:
- Date-based header: "Your moments"
- Gentle subtitle: "A gentle look at your experiences"
- Chronological moment cards with:
  - Category icon and color
  - Selected sentence or edited text
  - Timestamp
  - Brief reassurance summary
- No charts, graphs, or analytical displays anywhere
- Empty state with encouraging message

#### API Endpoints

```typescript
// Authentication
POST /api/auth/magic-link
POST /api/auth/verify

// Baby Management
POST /api/baby/setup
GET /api/baby/profile
PUT /api/baby/profile
POST /api/baby/share

// Moment Logging
POST /api/moments/create
GET /api/moments/history

// AI Reassurance
POST /api/reassurance/generate
POST /api/reassurance/secondary  // "Is today okay?" without moment

// Sentence Library
GET /api/sentences/[category]
```

#### Component Props Interface

```typescript
interface BabyProfile {
  id: string;
  name?: string;
  birthDate: Date;
  feedingType?: 'breast' | 'bottle' | 'mixed';
  createdAt: Date;
}

interface MomentLog {
  id: string;
  babyId: string;
  userId: string;
  category: 'feed' | 'sleep' | 'cry' | 'uncertain';
  presetId?: string;  // reference to selected sentence
  textSnapshot: string;  // actual text (preset or edited)
  timestamp: Date;
}

interface PresetSentence {
  id: string;
  category: 'feed' | 'sleep' | 'cry' | 'uncertain';
  text: string;
  order: number;
}

interface ReassuranceResponse {
  id: string;
  content: string;
  timestamp: Date;
  context: {
    babyAge: number;
    momentCategory?: string;
    momentText?: string;
    timeOfDay: 'morning' | 'afternoon' | 'evening' | 'night';
  };
}
```

## Data Models

### Database Schema

#### Users Table
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  last_sign_in TIMESTAMP WITH TIME ZONE
);
```

#### Babies Table
```sql
CREATE TABLE babies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT,
  birth_date DATE NOT NULL,
  feeding_type TEXT CHECK (feeding_type IN ('breast', 'bottle', 'mixed')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### Baby Access Table (for shared parenting)
```sql
CREATE TABLE baby_access (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  baby_id UUID REFERENCES babies(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  role TEXT DEFAULT 'parent' CHECK (role IN ('parent', 'caregiver')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(baby_id, user_id)
);
```

#### Moments Table
```sql
CREATE TABLE moments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  baby_id UUID REFERENCES babies(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  category TEXT NOT NULL CHECK (category IN ('feed', 'sleep', 'cry', 'uncertain')),
  preset_id TEXT,  -- reference to preset sentence
  text_snapshot TEXT NOT NULL,  -- actual text submitted
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### Preset Sentences Table
```sql
CREATE TABLE preset_sentences (
  id TEXT PRIMARY KEY,
  category TEXT NOT NULL CHECK (category IN ('feed', 'sleep', 'cry', 'uncertain')),
  text TEXT NOT NULL,
  display_order INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### Reassurance Metadata Table (Optional for MVP)
```sql
CREATE TABLE reassurance_metadata (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  baby_id UUID REFERENCES babies(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  moment_id UUID REFERENCES moments(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### Data Access Patterns

#### Moment Capture Flow
1. User taps "What just happened?" → Category modal opens
2. User selects category → Sentence bottom sheet opens
3. User taps sentence → Text populates input field
4. User submits (or optionally edits) → Moment stored in database
5. AI generates reassurance immediately
6. Real-time update to shared parents (if applicable)

#### Reassurance Generation Flow
1. User submits moment → Loading state with calming message
2. System retrieves baby context (age, name)
3. System includes moment category, selected sentence, time of day
4. AI generates response with maternal tone
5. Response displayed (minimal caching for error recovery only)
6. Minimal interaction metadata logged

## Error Handling

### Error Philosophy
All error handling must maintain the calming, reassuring nature of Havenly. Errors should never alarm or blame the user.

### Error Categories and Responses

#### Network/Connectivity Errors
- **Display**: "Taking a moment to sync... your information is safe"
- **Action**: Optimistic UI with automatic retry
- **Fallback**: Graceful degradation with calming messaging

#### Authentication Errors
- **Display**: "Let's try that email link again"
- **Action**: Offer to resend magic link
- **Fallback**: Clear, gentle instructions without technical jargon

#### Data Validation Errors
- **Display**: Gentle guidance without "error" language
- **Example**: "Birth date helps us give you the best support" (instead of "Invalid date")
- **Action**: Inline correction with helpful hints

#### AI Service Errors
- **Display**: "Taking a moment to gather thoughts... you're doing great"
- **Action**: Retry with cached fallback responses
- **Fallback**: Pre-written age-appropriate reassurance messages

#### Database Errors
- **Display**: "Keeping your information safe while we reconnect"
- **Action**: Queue operations for retry
- **Fallback**: Local storage with sync when available

### Error Recovery Strategies

1. **Graceful Degradation**: Core moment capture with optimistic UI updates
2. **Best-Effort Sync**: UI updates immediately, sync in background with retry
3. **Contextual Fallbacks**: Pre-written reassurance for common scenarios
4. **Silent Recovery**: Fix issues without alarming users
5. **Gentle Guidance**: Help users resolve issues without technical language

## Testing Strategy

### Testing Philosophy
Testing must ensure the system consistently delivers calming, anxiety-reducing experiences while maintaining technical reliability.

### Dual Testing Approach

**Unit Tests**: Verify specific examples, edge cases, and error conditions
- Component rendering with correct calming aesthetics
- API endpoint responses and error handling
- Data validation and transformation
- Authentication flow edge cases
- Sentence library completeness

**Property-Based Tests**: Verify universal properties across all inputs
- AI response tone and content guidelines
- Moment capture consistency
- Cross-parent data synchronization
- Empty state guidance

### Property-Based Testing Configuration
- **Framework**: fast-check for TypeScript property-based testing
- **Iterations**: Minimum 100 iterations per property test
- **Tagging**: Each test tagged with **Feature: havenly-mvp, Property {number}: {property_text}**

Both testing approaches are complementary and necessary for comprehensive coverage. Unit tests catch concrete bugs and validate specific user scenarios, while property tests verify that the system maintains its calming, supportive behavior across all possible inputs and edge cases.

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Core Properties

**Property 1: Magic Link Authentication Flow**
*For any* valid email address, when a magic link is requested and the resulting link is clicked, the system should authenticate the user without requiring additional credentials
**Validates: Requirements 1.2, 1.3**

**Property 2: Baby Profile Creation with Minimal Data**
*For any* baby profile creation attempt, the system should accept profiles with only birth date provided and optionally accept name and feeding type without requiring additional fields
**Validates: Requirements 2.1, 2.2**

**Property 3: Moment Capture Consistency**
*For any* moment category and selected sentence, when submitted, the system should create a timestamped record with the category, preset reference, and text snapshot without requiring additional data entry
**Validates: Requirements 3.3, 3.4, 3.6**

**Property 4: Sentence Library Completeness**
*For any* moment category (feed, sleep, cry, uncertain), the system should provide between 5-7 pre-written sentences that use first-person language and validate parental emotions
**Validates: Requirements 4.1, 4.2, 4.3, 4.4, 4.5**

**Property 5: AI Response Tone and Content Standards**
*For any* AI-generated reassurance response, the content should begin with calming statements, avoid anxiety-inducing words ("should", "average", "normal range"), contain at most one gentle suggestion, and maintain a maternal, supportive tone throughout
**Validates: Requirements 5.2, 5.3, 5.8**

**Property 6: Baby Name Usage in AI Responses**
*For any* AI response that references the baby, the baby's name should appear sparingly (at most once per response) and only in positive, affirming contexts
**Validates: Requirements 2.5, 5.4**

**Property 7: Immediate Reassurance Generation**
*For any* submitted moment, the system should generate and display reassurance immediately without requiring additional logs or consistent logging patterns
**Validates: Requirements 5.1, 6.2, 6.3**

**Property 8: Age-Contextual Reassurance**
*For any* baby profile with a birth date, AI responses should vary appropriately based on the calculated age, providing age-relevant reassurance and guidance
**Validates: Requirements 2.3, 5.1**

**Property 9: Secondary Reassurance Without Moment**
*For any* "Is today okay?" request, the system should provide reassurance using only baby age and time of day context, without requiring a moment log
**Validates: Requirements 7.1, 7.2**

**Property 10: Analytical Visualization Prohibition**
*For any* user interface screen, the system should never display charts, graphs, percentiles, or comparative analytical visualizations
**Validates: Requirements 8.2, 12.3**

**Property 11: Chronological History Display**
*For any* set of logged moments, when displaying history, moments should be ordered chronologically with the most recent moments appearing first
**Validates: Requirements 8.1**

**Property 12: Medical Advice Disclaimers**
*For any* AI-generated guidance or reassurance, appropriate medical disclaimers should be present, clearly stating the content is not medical advice
**Validates: Requirements 10.3**

**Property 13: Empty State Guidance**
*For any* user interface with no logged moments, the system should display gentle, encouraging guidance rather than empty screens or requests for more data
**Validates: Requirements 13.1, 13.2, 13.3**

**Property 14: Multi-Parent Data Unification**
*For any* baby profile with multiple associated users, all logged moments should appear in a unified view regardless of which parent logged them, with no differentiation or comparison between caregivers
**Validates: Requirements 14.1, 14.2, 14.3**

**Property 15: No Pressure Guardrails**
*For any* user interface element, the system should never display character counters, "add more details" prompts, "log again later" suggestions, or language suggesting inadequacy
**Validates: Requirements 12.1, 12.2, 12.4**

**Property 16: Navigation Flow Consistency**
*For any* user completing authentication or baby setup, the system should guide them through the appropriate next step (new users to baby setup, completed setup to home interface) without dead ends or confusion
**Validates: Requirements 1.4, 1.5**

**Property 17: Optional Text Editing**
*For any* selected preset sentence, the system should allow immediate submission without editing while also permitting light editing before submission
**Validates: Requirements 3.4, 3.5**

**Property 18: AI Response Freshness**
*For any* AI reassurance request, the system should never reuse verbatim responses from previous days, ensuring each interaction feels personal and contextual
**Validates: Requirements 5.6, 5.7**
