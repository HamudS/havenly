# Design Document: Havenly MVP

## Overview

Havenly is a web-based AI-powered reassurance application designed to reduce anxiety in first-time parents through gentle event logging and contextual emotional support. The system prioritizes emotional regulation over data analysis, using a minimal logging interface combined with intelligent pattern recognition to provide calming, age-appropriate reassurance.

The core architecture follows a mobile-first, server-side approach using Next.js with TypeScript, Supabase for data management, and server-side AI processing to ensure security and performance while maintaining the calming user experience that defines Havenly.

## Architecture

### System Architecture

```mermaid
graph TB
    A[Landing Page] --> B[Magic Link Auth]
    B --> C[Baby Setup]
    C --> D[Home Dashboard]
    D --> E[Event Logging]
    D --> F[AI Reassurance]
    D --> G[History View]
    
    E --> H[Supabase Database]
    F --> I[Server-side AI]
    I --> H
    
    subgraph "Core Data Flow"
        H --> J[Pattern Analysis]
        J --> I
        I --> F
    end
```

### Technology Stack

- **Frontend**: Next.js 14+ with App Router, TypeScript, Tailwind CSS
- **Backend**: Next.js API routes with server-side rendering
- **Database**: Supabase (PostgreSQL) with real-time subscriptions
- **Authentication**: Supabase Auth with magic link email authentication
- **AI Processing**: Server-side API calls (OpenAI/Anthropic) with response caching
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

#### 3. Event Logging Interface
- **HomeScreen**: Primary logging interface with one-tap buttons
- **EventLogger**: Handles feed, nap start/end, cry logging
- **StateTracker**: Manages active nap states and visual indicators
- **LoggingButtons**: Large, one-handed accessible buttons with calming design

#### 4. AI Reassurance System
- **ReassuranceEngine**: Processes events and generates contextual responses with time-of-day awareness
- **PatternAnalyzer**: Identifies qualitative patterns (e.g. “frequent”, “short”, “clustered”) without calculating averages, distributions, or numerical comparisons.
- **ResponseGenerator**: Creates maternal, calming AI responses with moment-of-use context (morning/evening/night)
- **ContextProvider**: Supplies baby age, historical context, and time-of-day bucket to AI
- **CacheManager**: Prevents verbatim response reuse across different days (caching only for error recovery)

#### 5. History and Review
- **HistoryView**: Simple chronological event display
- **EventList**: Clean, non-analytical presentation of past events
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
- **Touch Targets**: Minimum 44px height, 160px height for main logging buttons
- **Transitions**: 200-300ms duration, ease-out timing

#### Page-Specific UI Components

#### Page-Specific UI Components

**Landing Page** (`landing-page.html`):
- Hero section with maternal imagery and core promise: "We help you understand what's common for your baby"
- Three-column feature grid: One-Tap Logging, Age-Appropriate Reassurance, Gentle Support
- Sage green CTA button: "Join early access" with soft shadow
- Trust indicators: "Privacy first • Not medical advice"
- Consistent sage green spa icon for branding
- Warm, inviting copy that reduces anxiety from first interaction

**Authentication Page** (`auth-page.html`):
- Floating sage green background elements with gentle animation
- Centered card with backdrop blur effect
- "Let's get you settled" - maternal, welcoming headline
- Google OAuth button with clean styling
- Email magic link form with sage green focus states
- "We'll take this one step at a time" - anxiety-reducing messaging
- Footer links for Privacy, Terms, Help

**Baby Setup Page** (`baby-setup.html`):
- Progress indicator: "1 of 3" with visual progress bar
- "Tell us a little about your baby" - gentle, non-demanding headline
- Optional name field with helper text: "This helps us speak more gently with you"
- Required birth date picker with calendar icon
- Three feeding type options: Breast (default selected), Formula, Mixed
- Visual selection states with check icons and sage green borders
- Partner sharing section with heart icon: "Share the load"
- Encouraging completion: "You're doing great. We'll handle the rest."

**Home Dashboard** (`home-dashboard.html`):
- Welcome message: "Let's look at today together"
- Supportive subtext: "You're doing your best — we'll help you make sense of it"
- 2x2 grid of large logging buttons (160px height):
  - Feed (child_care icon)
  - Nap start (bedtime icon)
  - Nap end (wb_sunny icon)
  - Cry (sentiment_dissatisfied icon)
- Active nap state indicator (hidden by default, shown when nap active)
- Primary action button: "Is today normal?" with nightlight icon
- Recent activity timeline with color-coded icons and timestamps
- Empty state guidance for new users with heart icon

**Reassurance Page** (`reassurance-page.html`):
- Header with back navigation and user context (name, baby age)
- "All is well" indicator with animated heart icon
- Main reassurance message with age-specific context
- Calming language: "Take a deep breath. Your baby is developing exactly as expected"
- Expandable "Why is this happening?" section with detailed explanation
- Single gentle suggestion card with supporting image
- Action button: "View Swaddle Guide" (non-overwhelming)
- Final affirmation: "Nothing here looks concerning. You're doing a great job."

**History/Log Page** (`history-log.html`):
- Date-based header: "Today, Oct 24" with "Your day so far"
- Gentle subtitle: "A gentle look at your baby's milestones"
- Chronological event cards with:
  - Color-coded icons (sleep: lavender, feed: blush, cry: mint)
  - Event type and timestamp
  - Brief, non-analytical descriptions
  - Hover states with sage green accents
- Day separator: "Start of day" with subtle line
- Floating add button for quick event logging
- Empty state with encouraging message about gradual data building
- No charts, graphs, or analytical displays anywhere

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

// Event Logging
POST /api/events/feed
POST /api/events/nap-start
POST /api/events/nap-end
POST /api/events/cry
GET /api/events/current-state

// AI Reassurance
POST /api/reassurance/generate
GET /api/reassurance/history

// History
GET /api/events/history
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

interface EventLog {
  id: string;
  babyId: string;
  type: 'feed' | 'nap_start' | 'nap_end' | 'cry';
  timestamp: Date;
  duration?: number; // for completed naps
  userId: string;
}

interface ReassuranceResponse {
  id: string;
  content: string;
  timestamp: Date;
  context: {
    babyAge: number;
    recentEvents: EventLog[];
    patterns: PatternSummary;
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

#### Events Table
```sql
CREATE TABLE events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  baby_id UUID REFERENCES babies(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL CHECK (event_type IN ('feed', 'nap_start', 'nap_end', 'cry')),
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  duration_minutes INTEGER, -- for completed naps
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### Reassurance History Table (Optional for MVP)
```sql
CREATE TABLE reassurance_metadata (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  baby_id UUID REFERENCES babies(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  input_hash TEXT NOT NULL, -- hash of context, not full content
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### Data Access Patterns

#### Event Logging Flow
1. User taps logging button → Immediate UI feedback
2. Event stored in database with timestamp
3. Real-time update to shared parents (if applicable)
4. State tracking updated (for nap management)

#### Reassurance Generation Flow
1. User requests reassurance → Loading state with calming message
2. System retrieves recent events and baby context
3. Pattern analysis performed (focusing on reassuring insights)
4. AI generates response with maternal tone and time-of-day context
5. Response displayed (cached only for error recovery, never reused verbatim across different days)
6. Minimal interaction metadata logged for future context

## Error Handling

### Error Philosophy
All error handling must maintain the calming, reassuring nature of Havenly. Errors should never alarm or blame the user.

### Error Categories and Responses

#### Network/Connectivity Errors
- **Display**: "Taking a moment to sync... your information is safe"
- **Action**: Best-effort optimistic UI with automatic retry on failure
- **Fallback**: Graceful degradation with calming messaging (full offline mode deferred post-MVP)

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

1. **Graceful Degradation**: Core logging functions with optimistic UI updates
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

**Property-Based Tests**: Verify universal properties across all inputs
- AI response tone and content guidelines
- Event logging consistency and state management
- Pattern analysis accuracy without anxiety-inducing comparisons
- Cross-parent data synchronization

### Property-Based Testing Configuration (MVP Focus)
- **Framework**: fast-check for TypeScript property-based testing
- **Iterations**: Minimum 100 iterations per property test
- **MVP Priority**: Focus on 5 core properties for initial implementation:
  1. AI tone & language constraints (Properties 5, 7)
  2. Baby name usage rules (Property 6)
  3. No charts/analytics ever (Property 10)
  4. Nap state consistency (Property 4)
  5. Empty-state reassurance (Property 13)
- **Tagging**: Each test tagged with **Feature: havenly-mvp, Property {number}: {property_text}**
- **Full Suite**: Remaining 12 properties documented for post-MVP implementation

Both testing approaches are complementary and necessary for comprehensive coverage. Unit tests catch concrete bugs and validate specific user scenarios, while property tests verify that the system maintains its calming, supportive behavior across all possible inputs and edge cases.

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property Reflection

After analyzing all acceptance criteria, several properties can be consolidated to eliminate redundancy:
- AI response properties (4.1-4.7) can be combined into comprehensive tone and content validation
- Event logging properties (3.1-3.4) share common validation patterns
- State management properties (10.1-10.4) work together to ensure consistent nap tracking
- UI content restriction properties (5.4, 6.2) can be unified

### Core Properties

**Property 1: Magic Link Authentication Flow**
*For any* valid email address, when a magic link is requested and the resulting link is clicked, the system should authenticate the user without requiring additional credentials
**Validates: Requirements 1.2, 1.3**

**Property 2: Baby Profile Creation with Minimal Data**
*For any* baby profile creation attempt, the system should accept profiles with only birth date provided and optionally accept name and feeding type without requiring additional fields
**Validates: Requirements 2.1, 2.2**

**Property 3: Event Logging Consistency**
*For any* event type (feed, nap_start, nap_end, cry), when logged, the system should create a timestamped record without requiring additional data entry beyond the event type itself
**Validates: Requirements 3.1, 3.4, 3.6**

**Property 4: Nap State Management**
*For any* sequence of nap start and nap end events, the system should correctly track active nap states, prevent duplicate starts during active naps, and calculate accurate durations upon completion
**Validates: Requirements 3.2, 3.3, 10.1, 10.3**

**Property 5: AI Response Tone and Content Standards**
*For any* AI-generated reassurance response, the content should begin with calming statements, avoid anxiety-inducing words ("should", "average", "normal range"), contain at most one gentle suggestion, and maintain a maternal, supportive tone throughout
**Validates: Requirements 4.1, 4.2, 4.3, 4.7**

**Property 6: Baby Name Usage in AI Responses**
*For any* AI response that references the baby, the baby's name should appear sparingly (at most once per response) and only in positive, affirming contexts
**Validates: Requirements 2.5, 4.4**

**Property 7: AI Response Reassurance Priority**
*For any* reassurance request, regardless of available data quantity, the AI should prioritize calming, supportive responses over analytical precision and never suggest inadequacy due to insufficient data
**Validates: Requirements 4.6, 11.2, 11.3**

**Property 8: Age-Contextual Reassurance**
*For any* baby profile with a birth date, AI responses should vary appropriately based on the calculated age, providing age-relevant reassurance and guidance
**Validates: Requirements 2.3, 5.2**

**Property 9: Pattern Analysis Over Individual Events**
*For any* set of logged events, when generating reassurance, the system should analyze patterns across multiple events rather than focusing on individual occurrences
**Validates: Requirements 5.1**

**Property 10: Analytical Visualization Prohibition**
*For any* user interface screen, the system should never display charts, graphs, percentiles, or comparative analytical visualizations
**Validates: Requirements 5.4, 6.2**

**Property 11: Chronological History Display**
*For any* set of logged events, when displaying history, events should be ordered chronologically with the most recent events appearing first
**Validates: Requirements 6.1**

**Property 12: Medical Advice Disclaimers**
*For any* AI-generated guidance or reassurance, appropriate medical disclaimers should be present, clearly stating the content is not medical advice
**Validates: Requirements 8.3**

**Property 13: Empty State Guidance**
*For any* user interface with no logged events, the system should display gentle, encouraging guidance rather than empty screens or requests for more data
**Validates: Requirements 11.1**

**Property 14: Multi-Parent Data Unification**
*For any* baby profile with multiple associated users, all logged events should appear in a unified view regardless of which parent logged them, with no differentiation or comparison between caregivers
**Validates: Requirements 12.1, 12.2, 12.3**

**Property 15: Active Nap Visual Indication**
*For any* active nap state, the home screen should provide clear visual indication of the ongoing nap without using alarming or urgent design elements
**Validates: Requirements 10.2**

**Property 16: Navigation Flow Consistency**
*For any* user completing authentication or baby setup, the system should guide them through the appropriate next step (new users to baby setup, completed setup to home interface) without dead ends or confusion
**Validates: Requirements 1.4, 1.5**

**Property 17: Manual Override Without Alarm**
*For any* system state that allows manual override (such as nap management), the override functionality should work without displaying warning messages or alarming language
**Validates: Requirements 10.4**

**Property 18: AI Response Freshness**
*For any* AI reassurance request on different days, the system should never reuse verbatim responses, ensuring each interaction feels personal and contextual rather than robotic
**Validates: Requirements 4.6, 4.7**