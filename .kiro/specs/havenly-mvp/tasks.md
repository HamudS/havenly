# Implementation Plan: Havenly MVP

## Overview

This implementation plan breaks down the Havenly MVP into discrete coding tasks that build incrementally toward a calming, moment-based reassurance capture tool for first-time parents. Each task focuses on core functionality while maintaining the anxiety-reducing philosophy that defines Havenly.

The implementation follows a mobile-first approach using Next.js 14, TypeScript, Tailwind CSS, and Supabase, with server-side AI processing to ensure security and performance.

## Tasks

- [ ] 1. Project Setup and Foundation
  - Initialize Next.js 14 project with App Router and TypeScript
  - Configure Tailwind CSS with custom design system (sage green, warm off-white colors from design spec)
  - Set up Supabase integration for authentication and database
  - Create basic project structure and environment configuration
  - Install required dependencies (fast-check for property testing)
  - _Requirements: 11.1, 11.2, 11.3, 11.4_

- [ ]* 1.1 Write property test for project configuration
  - **Property 10: Analytical Visualization Prohibition**
  - **Validates: Requirements 8.2, 12.3**

- [-] 2. Database Schema and Models
  - [x] 2.1 Create Supabase database schema
    - Implement users, babies, baby_access, moments, preset_sentences, and reassurance_metadata tables
    - Set up Row Level Security (RLS) policies for data protection
    - Create database migrations and seed preset sentences for all four categories
    - _Requirements: 2.4, 10.1, 10.4_

  - [x] 2.2 Create TypeScript data models and interfaces
    - Define BabyProfile, MomentLog, PresetSentence, ReassuranceResponse interfaces matching database schema
    - Implement data validation functions using Zod or similar
    - Create Supabase client configuration and type definitions
    - _Requirements: 2.1, 2.2, 3.1_

  - [ ]* 2.3 Write property test for multi-parent data access
    - **Property 14: Multi-Parent Data Unification**
    - **Validates: Requirements 14.1, 14.2, 14.3**

- [ ] 3. Authentication System
  - [ ] 3.1 Implement magic link authentication
    - Create Supabase Auth integration with email-only signup
    - Build magic link generation and verification flow
    - Set up authentication middleware for protected routes
    - _Requirements: 1.2, 1.3_

  - [ ] 3.2 Create authentication guards and session management
    - Implement route protection for authenticated areas
    - Handle session persistence and token refresh
    - Create user context provider for React components
    - _Requirements: 1.3_

  - [ ]* 3.3 Write property test for authentication flow
    - **Property 1: Magic Link Authentication Flow**
    - **Validates: Requirements 1.2, 1.3**

- [ ] 4. Landing Page and Authentication Implementation
  - [ ] 4.1 Create landing page with core promise messaging
    - Build Next.js landing page component with Tailwind configuration
    - Implement hero section with "We help you make sense of moments"
    - Add three feature cards: Moment Capture, Immediate Reassurance, Gentle Support
    - Include trust indicators and privacy-first messaging
    - _Requirements: 1.1, 9.1, 9.2_

  - [ ] 4.2 Build authentication page with magic link flow
    - Create authentication page component
    - Implement floating background elements with gentle animations
    - Create email magic link integration with Supabase
    - Add maternal messaging: "Let's get you settled" and "We'll take this one step at a time"
    - _Requirements: 1.2, 1.3_

- [ ] 5. Baby Profile Setup and Onboarding
  - [ ] 5.1 Create baby setup page with progress indicator
    - Build baby setup page component
    - Implement progress bar and gentle form validation
    - Add optional name field with helper text: "This helps us speak more gently with you"
    - Create birth date picker with calendar icon and required validation
    - _Requirements: 1.4, 2.1, 2.2_

  - [ ] 5.2 Implement feeding type selection and partner sharing
    - Create three feeding options: Breast (default), Formula, Mixed with visual selection
    - Add partner invitation section with heart icon: "Share the load"
    - Implement email invitation functionality for shared baby profiles
    - Add encouraging completion message: "You're doing great. We'll handle the rest."
    - _Requirements: 2.1, 2.2, 14.1_

  - [ ]* 5.3 Write property test for baby profile creation
    - **Property 2: Baby Profile Creation with Minimal Data**
    - **Validates: Requirements 2.1, 2.2**

- [ ] 6. Checkpoint - Authentication and Setup Complete
  - Ensure all tests pass, ask the user if questions arise.

- [x] 7. Home Dashboard and Moment Capture Interface
  - [x] 7.1 Create home dashboard with primary CTA
    - Build home dashboard component at /app/dashboard/page.tsx
    - Implement welcome message: "What just happened?"
    - Add supportive subtext: "We're here to help you make sense of it"
    - Create large primary action button: "What just happened?" (160px height)
    - Add secondary action button: "Is today okay?" (smaller, below primary)
    - _Requirements: 3.1, 3.7, 9.3_

  - [x] 7.2 Build category selection modal
    - Create bottom sheet modal component for category selection
    - Implement four category cards with emoji icons:
      - 🍼 Feeding moment
      - 😴 Sleep / nap moment
      - 😢 Crying / fussiness
      - 🌱 Something feels off / I'm unsure
    - Add gentle close button without pressure
    - Ensure one-handed mobile accessibility
    - _Requirements: 3.1, 3.2_

  - [x] 7.3 Build sentence selection bottom sheet
    - Create sentence selection modal component
    - Display category header with icon
    - Render 5-7 tappable sentence cards per category
    - Implement tap-to-select functionality that populates input field
    - Add minimal "Or write your own" option (not prominent)
    - Enable submit button after selection
    - _Requirements: 3.3, 3.4, 4.1, 4.2, 4.3, 4.4, 4.5_

  - [x] 7.4 Implement moment submission and storage
    - Create API route: /api/moments/create
    - Handle moment submission with category, preset_id, and text_snapshot
    - Allow optional text editing before submission
    - Store moment in database with timestamp
    - Trigger immediate AI reassurance generation
    - _Requirements: 3.4, 3.5, 3.6_

  - [x] 7.5 Add recent moments timeline and empty states
    - Implement recent moments timeline with category icons
    - Add empty state guidance for new users with heart icon
    - Show encouraging messages when no moments exist
    - _Requirements: 13.1_

  - [ ]* 7.6 Write property test for moment capture consistency
    - **Property 3: Moment Capture Consistency**
    - **Validates: Requirements 3.3, 3.4, 3.6**

  - [ ]* 7.7 Write property test for sentence library completeness
    - **Property 4: Sentence Library Completeness**
    - **Validates: Requirements 4.1, 4.2, 4.3, 4.4, 4.5**

- [x] 8. Pre-Written Sentence Library Implementation
  - [x] 8.1 Create sentence library data and API
    - Seed database with 5-7 sentences per category
    - Create API route: /api/sentences/[category]
    - Implement sentence retrieval by category
    - Ensure all sentences use first-person, validating language
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6_

  - [x] 8.2 Build sentence management utilities
    - Create utility functions for sentence formatting
    - Implement sentence validation (no shaming, comparing, or anxiety-inducing language)
    - Add sentence ordering logic
    - _Requirements: 4.5, 4.6_

- [ ] 9. AI Reassurance System
  - [x] 9.1 Create reassurance page interface
    - Build reassurance page component at /app/reassurance/page.tsx
    - Implement header with back navigation and user context (name, baby age)
    - Add "All is well" indicator with animated heart icon
    - Create main reassurance message area with age-specific context
    - Connect moment submission to reassurance page navigation
    - _Requirements: 5.1, 5.7, 6.1_

  - [x] 9.2 Build expandable explanation and suggestion sections
    - Implement expandable "Why is this happening?" section
    - Create single gentle suggestion card (optional)
    - Include final affirmation: "You're doing a great job."
    - Ensure no more than one suggestion per response
    - _Requirements: 5.8_

  - [x] 9.3 Implement AI response generation API route
    - Create /api/reassurance/generate endpoint
    - Add OpenAI or Anthropic integration with server-side API calls
    - Create prompt templates ensuring maternal, calming tone
    - Include context: category, selected sentence, baby age, time of day
    - Add content filtering to avoid anxiety-inducing words ("should", "average", "normal range")
    - Implement calming opening statements
    - _Requirements: 5.1, 5.2, 5.3, 5.7_

  - [ ] 9.4 Implement secondary reassurance without moment
    - Create /api/reassurance/secondary endpoint for "Is today okay?" requests
    - Generate reassurance using only baby age and time of day
    - Provide age-appropriate general reassurance
    - _Requirements: 7.1, 7.2_

  - [ ] 9.5 Add response freshness management
    - Implement system to prevent verbatim reuse across days
    - Allow minimal caching only for error recovery
    - Ensure each interaction feels personal and contextual
    - Create fallback responses for AI service failures
    - _Requirements: 5.6_

  - [ ]* 9.6 Write property test for AI response tone and content
    - **Property 5: AI Response Tone and Content Standards**
    - **Validates: Requirements 5.2, 5.3, 5.8**

  - [ ]* 9.7 Write property test for baby name usage in responses
    - **Property 6: Baby Name Usage in AI Responses**
    - **Validates: Requirements 2.5, 5.4**

  - [ ]* 9.8 Write property test for immediate reassurance generation
    - **Property 7: Immediate Reassurance Generation**
    - **Validates: Requirements 5.1, 6.2, 6.3**

- [ ] 10. History and Review Interface
  - [ ] 10.1 Create chronological history page
    - Build history page component at /app/history/page.tsx
    - Implement date-based header: "Your moments"
    - Add gentle subtitle: "A gentle look at your experiences"
    - Create chronological moment cards with category icons, text, and timestamps
    - Add navigation back to dashboard
    - _Requirements: 8.1, 8.2_

  - [ ] 10.2 Add moment display and navigation features
    - Implement moment cards with category color coding
    - Add floating add button for quick moment capture
    - Create empty state with encouraging message
    - Ensure no charts, graphs, or analytical displays anywhere
    - Connect "View history" link from dashboard to history page
    - _Requirements: 8.4, 13.1_

  - [ ]* 10.3 Write property test for empty state guidance
    - **Property 13: Empty State Guidance**
    - **Validates: Requirements 13.1, 13.2, 13.3**

  - [ ]* 10.4 Write property test for chronological history display
    - **Property 11: Chronological History Display**
    - **Validates: Requirements 8.1**

- [ ] 11. Error Handling and Edge Cases
  - [ ] 11.1 Implement graceful error handling
    - Add calming error messages without technical jargon
    - Create optimistic UI with background retry logic
    - Implement offline state handling with gentle messaging
    - Update all API routes with consistent error response format
    - _Requirements: 10.3_

  - [ ] 11.2 Create medical advice disclaimers
    - Add appropriate disclaimers to AI responses
    - Ensure clear communication that content is not medical advice
    - Implement consistent disclaimer placement across all AI interactions
    - _Requirements: 10.3_

  - [ ]* 11.3 Write property test for medical disclaimers
    - **Property 12: Medical Advice Disclaimers**
    - **Validates: Requirements 10.3**

- [ ] 12. Emotional Safety Guardrails
  - [ ] 12.1 Implement no-pressure UI elements
    - Ensure no character counters on text inputs
    - Remove any "add more details" or "log again later" prompts
    - Verify no analytics, metrics, or comparisons shown to users
    - Add messaging that captured moments are "enough"
    - _Requirements: 12.1, 12.2, 12.3, 12.4, 12.5_

  - [ ]* 12.2 Write property test for no pressure guardrails
    - **Property 15: No Pressure Guardrails**
    - **Validates: Requirements 12.1, 12.2, 12.4**

- [ ] 13. Privacy and Security Implementation
  - [ ] 13.1 Configure data protection measures
    - Implement proper data encryption and secure storage
    - Set up minimal analytics tracking for core functionality only
    - Configure Supabase RLS policies for multi-tenant security
    - _Requirements: 10.1, 10.2, 10.4_

  - [ ] 13.2 Create privacy policy and transparency features
    - Add accessible privacy policy content
    - Ensure clear communication about data usage
    - Implement data export functionality for user transparency
    - _Requirements: 10.5_

- [ ] 14. Final Integration and Polish
  - [ ] 14.1 Wire all components together
    - Connect authentication, moment capture, AI, and history systems
    - Ensure seamless user flow from onboarding to daily use
    - Implement proper error boundaries and fallback states
    - _Requirements: 1.5, 11.6_

  - [ ] 14.2 Optimize mobile experience
    - Fine-tune responsive design and touch interactions
    - Ensure all features work smoothly on mobile devices
    - Test one-handed operation and accessibility
    - Verify all touch targets meet minimum 44px height
    - _Requirements: 9.1, 9.3_

  - [ ]* 14.3 Write property test for navigation flow consistency
    - **Property 16: Navigation Flow Consistency**
    - **Validates: Requirements 1.4, 1.5**

  - [ ]* 14.4 Write property test for optional text editing
    - **Property 17: Optional Text Editing**
    - **Validates: Requirements 3.4, 3.5**

  - [ ]* 14.5 Write integration tests for core user flows
    - Test complete user journeys from signup to reassurance
    - Validate that all features maintain calming user experience
    - _Requirements: 11.6_

- [ ] 15. Final Checkpoint - Complete System Validation
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation and user feedback opportunities
- All implementations must pass the quality test: "Does this make a tired first-time parent feel calmer?"
- Focus on emotional safety: no character counters, no pressure to log more, no analytics shown to users
- One moment → one reassurance: parents can log once per day, once every few days, or only during rough moments
