# Implementation Plan: Havenly MVP

## Overview

This implementation plan breaks down the Havenly MVP into discrete coding tasks that build incrementally toward a calming, AI-powered reassurance app for first-time parents. Each task focuses on core functionality while maintaining the anxiety-reducing philosophy that defines Havenly.

The implementation follows a mobile-first approach using Next.js 14, TypeScript, Tailwind CSS, and Supabase, with server-side AI processing to ensure security and performance.

## Current Status

**Project State**: MVP is functionally complete! All core features are implemented including authentication, baby profile setup, event logging, AI reassurance system, and history interface. Property-based tests are implemented for critical functionality. Ready for final polish and deployment preparation.

## Tasks

**MVP Rule**: Any task that prevents anxiety, shame, or emotional harm is mandatory, regardless of development speed.

**Task Classification**:
- 🟢 **Required**: Core functionality and emotional safety (must implement)
- 🟡 **Optional**: Robustness improvements (can defer for speed)  
- 🔵 **Post-MVP**: Advanced hardening (document for later)

- [x] 1. Project Setup and Foundation
  - Initialize Next.js 14 project with App Router and TypeScript
  - Configure Tailwind CSS with custom design system (sage green, warm off-white colors from design spec)
  - Set up Supabase integration for authentication and database
  - Create basic project structure and environment configuration
  - Install required dependencies (fast-check for property testing)
  - _Requirements: 9.1, 9.2, 9.3, 9.4_

- [ ]* 1.1 Write property test for project configuration 🟡
  - **Property 10: Analytical Visualization Prohibition**
  - **Validates: Requirements 5.4, 6.2**

- [x] 2. Database Schema and Models
  - [x] 2.1 Create Supabase database schema
    - Implement users, babies, baby_access, events, and reassurance_metadata tables with RLS policies
    - Set up Row Level Security (RLS) policies for data protection
    - Create database migrations and seed data for development
    - _Requirements: 2.4, 8.1, 8.4_

  - [x] 2.2 Create TypeScript data models and interfaces
    - Define BabyProfile, EventLog, ReassuranceResponse interfaces matching database schema
    - Implement data validation functions using Zod or similar
    - Create Supabase client configuration and type definitions
    - _Requirements: 2.1, 2.2, 3.1_

  - [x] 2.3 Write property test for multi-parent data access 🟡
    - **Property 14: Multi-Parent Data Unification**
    - **Validates: Requirements 12.1, 12.2, 12.3**

- [x] 3. Authentication System
  - [x] 3.1 Implement magic link authentication
    - Create Supabase Auth integration with email-only signup
    - Build magic link generation and verification flow
    - Set up authentication middleware for protected routes
    - _Requirements: 1.2, 1.3_

  - [x] 3.2 Create authentication guards and session management
    - Implement route protection for authenticated areas
    - Handle session persistence and token refresh
    - Create user context provider for React components
    - _Requirements: 1.3_

  - [x] 3.3 Write property test for authentication flow 🟢
    - **Property 1: Magic Link Authentication Flow**
    - **Validates: Requirements 1.2, 1.3**

- [x] 4. Landing Page and Authentication Implementation
  - [x] 4.1 Create landing page with core promise messaging
    - Convert landing-page.html to Next.js component with Tailwind configuration
    - Implement hero section with "We help you understand what's common for your baby"
    - Add three feature cards: One-Tap Logging, Age-Appropriate Reassurance, Gentle Support
    - Include trust indicators and privacy-first messaging
    - _Requirements: 1.1, 7.1, 7.2_

  - [x] 4.2 Build authentication page with magic link flow
    - Convert auth-page.html to Next.js component
    - Implement floating background elements with gentle animations
    - Create Google OAuth and email magic link integration with Supabase
    - Add maternal messaging: "Let's get you settled" and "We'll take this one step at a time"
    - _Requirements: 1.2, 1.3_

  - [x] 4.3 Write property test for magic link authentication 🟢
    - **Property 1: Magic Link Authentication Flow**
    - **Validates: Requirements 1.2, 1.3**

- [x] 5. Baby Profile Setup and Onboarding
  - [x] 5.1 Create baby setup page with progress indicator
    - Convert baby-setup.html to Next.js component
    - Implement progress bar (1 of 3 steps) and gentle form validation
    - Add optional name field with helper text: "This helps us speak more gently with you"
    - Create birth date picker with calendar icon and required validation
    - _Requirements: 1.4, 2.1, 2.2_

  - [x] 5.2 Implement feeding type selection and partner sharing
    - Create three feeding options: Breast (default), Formula, Mixed with visual selection
    - Add partner invitation section with heart icon: "Share the load"
    - Implement email invitation functionality for shared baby profiles
    - Add encouraging completion message: "You're doing great. We'll handle the rest."
    - _Requirements: 2.1, 2.2, 12.1_

  - [x] 5.3 Write property test for baby profile creation 🟢
    - **Property 2: Baby Profile Creation with Minimal Data**
    - **Validates: Requirements 2.1, 2.2**

- [x] 6. Checkpoint - Authentication and Setup Complete
  - Ensure all tests pass, ask the user if questions arise.

- [x] 7. Home Dashboard and Event Logging
  - [x] 7.1 Replace placeholder dashboard with home dashboard interface
    - Replace current dashboard page with home dashboard component
    - Convert home-dashboard.html design to Next.js component
    - Implement welcome message: "Let's look at today together"
    - Add supportive subtext: "You're doing your best — we'll help you make sense of it"
    - Create 2x2 grid of large logging buttons (160px height) with proper icons
    - Add "Is today normal?" reassurance button with nightlight icon
    - _Requirements: 3.1, 3.2, 3.4, 7.3_

  - [x] 7.2 Implement event logging backend API routes
    - Create API routes: /api/events/feed, /api/events/nap-start, /api/events/nap-end, /api/events/cry
    - Handle timestamp-only logging for each event type
    - Implement nap state tracking and duration calculation
    - Add proper error handling with calming messages
    - _Requirements: 3.1, 3.2, 3.3, 3.4_

  - [x] 7.3 Add nap state management and visual indicators
    - Track active nap states in database and UI
    - Display active nap status indicator on home screen with calming design
    - Prevent duplicate nap starts with gentle feedback
    - Implement manual override functionality without alarming language
    - _Requirements: 10.1, 10.2, 10.3, 10.4_

  - [x] 7.4 Add recent activity timeline and empty states
    - Implement recent activity timeline with color-coded icons
    - Add empty state guidance for new users with heart icon
    - Show encouraging messages when no events exist
    - _Requirements: 11.1_

  - [x] 7.5 Write property test for event logging consistency 🟢
    - **Property 3: Event Logging Consistency**
    - **Validates: Requirements 3.1, 3.4, 3.6**

  - [x] 7.6 Write property test for nap state management 🟢
    - **Property 4: Nap State Management**
    - **Validates: Requirements 3.2, 3.3, 10.1, 10.3**

- [x] 8. History and Review Interface
  - [x] 8.1 Create chronological history page
    - Convert history-log.html to Next.js component at /app/history/page.tsx
    - Implement date-based header: "Today, [Date]" with "Your day so far"
    - Add gentle subtitle: "A gentle look at your baby's milestones"
    - Create chronological event cards with color-coded icons and timestamps
    - Add navigation back to dashboard
    - _Requirements: 6.1, 6.2_

  - [x] 8.2 Add event display and navigation features
    - Implement day separator: "Start of day" with subtle line
    - Add floating add button for quick event logging
    - Create empty state with encouraging message about gradual data building
    - Ensure no charts, graphs, or analytical displays anywhere
    - Connect "View all activity" link from dashboard to history page
    - _Requirements: 6.4, 11.1_

  - [x] 8.3 Write property test for empty state guidance 🟢

    - **Property 13: Empty State Guidance**
    - **Validates: Requirements 11.1**

- [x] 9. AI Reassurance System
  - [x] 9.1 Create reassurance page interface
    - Convert reassurance-page.html to Next.js component at /app/reassurance/page.tsx
    - Implement header with back navigation and user context (name, baby age)
    - Add "All is well" indicator with animated heart icon
    - Create main reassurance message area with age-specific context
    - Connect "Is today normal?" button from dashboard to reassurance page
    - _Requirements: 4.1, 4.6, 9.5_

  - [x] 9.2 Build expandable explanation and suggestion sections
    - Implement expandable "Why is this happening?" section with detailed explanation
    - Create single gentle suggestion card with supporting image
    - Add action button: "View Swaddle Guide" (non-overwhelming)
    - Include final affirmation: "Nothing here looks concerning. You're doing a great job."
    - _Requirements: 5.1, 5.2_

  - [x] 9.3 Implement AI response generation API route
    - Create /api/reassurance/generate endpoint for AI response generation
    - Add OpenAI or Anthropic integration with server-side API calls
    - Create prompt templates ensuring maternal, calming tone
    - Add content filtering to avoid anxiety-inducing words ("should", "average", "normal range")
    - Include time-of-day context for relevant phrasing
    - Implement calming language: "Take a deep breath. Your baby is developing exactly as expected"
    - _Requirements: 4.1, 4.2, 4.3, 4.7_

  - [x] 9.4 Add response caching and freshness management
    - Implement cache system that prevents verbatim reuse across days
    - Allow caching only for error recovery scenarios
    - Ensure each interaction feels personal and contextual rather than robotic
    - Create fallback responses for AI service failures
    - Store minimal interaction metadata for future context
    - _Requirements: 4.6_

  - [x] 9.5 Write property test for AI response tone and content 🟢

    - **Property 5: AI Response Tone and Content Standards**
    - **Validates: Requirements 4.1, 4.2, 4.3, 4.7**


  - [ ]* 9.6 Write property test for baby name usage in responses 🟢
    - **Property 6: Baby Name Usage in AI Responses**
    - **Validates: Requirements 2.5, 4.4**

  - [ ]* 9.7 Write property test for reassurance priority 🟡
    - **Property 7: AI Response Reassurance Priority**
    - **Validates: Requirements 4.6, 11.2, 11.3**

- [x] 10. Error Handling and Edge Cases
  - [x] 10.1 Implement graceful error handling
    - Add calming error messages without technical jargon
    - Create optimistic UI with background retry logic
    - Implement offline state handling with gentle messaging
    - Update all API routes with consistent error response format
    - _Requirements: 8.3_

  - [x] 10.2 Create medical advice disclaimers
    - Add appropriate disclaimers to AI responses
    - Ensure clear communication that content is not medical advice
    - Implement consistent disclaimer placement across all AI interactions
    - _Requirements: 8.3_

  - [ ]* 10.3 Write property test for medical disclaimers 🟡
    - **Property 12: Medical Advice Disclaimers**
    - **Validates: Requirements 8.3**

- [x] 11. Privacy and Security Implementation
  - [x] 11.1 Configure data protection measures
    - Implement proper data encryption and secure storage
    - Set up minimal analytics tracking for core functionality only
    - Configure Supabase RLS policies for multi-tenant security
    - _Requirements: 8.1, 8.2, 8.4_

  - [x] 11.2 Create privacy policy and transparency features
    - Add accessible privacy policy content
    - Ensure clear communication about data usage
    - Implement data export functionality for user transparency
    - _Requirements: 8.5_

- [x] 12. Final Integration and Polish
  - [x] 12.1 Wire all components together
    - Connect authentication, logging, AI, and history systems
    - Ensure seamless user flow from onboarding to daily use
    - Implement proper error boundaries and fallback states
    - _Requirements: 1.5, 9.6_

  - [x] 12.2 Optimize mobile experience
    - Fine-tune responsive design and touch interactions
    - Ensure all features work smoothly on mobile devices
    - Test one-handed operation and accessibility
    - _Requirements: 7.1, 7.3_

  - [x] 12.3 Write integration tests for core user flows 🔵

    - Test complete user journeys from signup to reassurance
    - Validate that all features maintain calming user experience
    - _Requirements: 9.6_

- [x] 13. Final Checkpoint - Complete System Validation
  - Ensure all tests pass, ask the user if questions arise.

## Notes

**Task Classification**:
- 🟢 **Required**: Core functionality and emotional safety tests (must implement for MVP)
- � ***Optional**: Robustness improvements that can be deferred for speed
- �  **Post-MVP**: Advanced hardening documented for future implementation

**Emotional Safety Priority**: Tasks marked 🟢 include all tests that prevent anxiety, shame, or emotional harm and are mandatory regardless of development timeline.

Each task references specific requirements for traceability. Checkpoints ensure incremental validation and user feedback opportunities. All implementations must pass the quality test: "Does this make a tired first-time parent feel calmer?"