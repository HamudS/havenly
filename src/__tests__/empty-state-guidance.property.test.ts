/**
 * Property-Based Tests for Empty State Guidance
 * Feature: havenly-mvp, Property 13: Empty State Guidance
 * Validates: Requirements 11.1
 */

import { render as rtlRender, waitFor, act } from '@testing-library/react'
import '@testing-library/jest-dom'
import React from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

// Pages use React Query hooks, so every render needs a fresh QueryClient
function render(ui: React.ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return rtlRender(
    React.createElement(QueryClientProvider, { client: queryClient }, ui)
  )
}

// Mock the auth context and components
jest.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({
    user: { id: 'test-user', email: 'test@example.com' },
    signOut: jest.fn()
  })
}))

jest.mock('@/contexts/ThemeContext', () => ({
  useTheme: () => ({
    theme: 'light',
    resolvedTheme: 'light',
    setTheme: jest.fn(),
    toggleTheme: jest.fn()
  })
}))

jest.mock('@/components/AuthGuard', () => ({
  RequireAuth: ({ children }: { children: React.ReactNode }) => React.createElement('div', {}, children)
}))

// Mock Next.js router
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    back: jest.fn()
  }),
  useSearchParams: () => ({
    get: () => null
  })
}))

// Mock fetch for API calls
global.fetch = jest.fn()

describe('Property-Based Tests: Empty State Guidance', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    
    // Mock API responses to return empty events
    ;(global.fetch as jest.Mock).mockImplementation((url: string) => {
      if (url.includes('/api/events/history')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve([]) // Empty events array
        })
      }
      if (url.includes('/api/events/current-state')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ napState: { isActive: false } })
        })
      }
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({})
      })
    })
  })

  /**
   * Property 13: Empty State Guidance
   * For any user interface with no logged events, the system should display 
   * gentle, encouraging guidance rather than empty screens or requests for more data
   * Validates: Requirements 11.1
   */
  describe('Property 13: Empty State Guidance', () => {

    it('should display gentle guidance instead of empty screens when no events exist', async () => {
      const { default: DashboardPage } = await import('@/app/dashboard/page')
      const { default: HistoryPage } = await import('@/app/history/page')

      // Test Dashboard empty state
      const { unmount: unmountDashboard } = render(React.createElement(DashboardPage))
      
      await act(async () => {
        await new Promise(resolve => setTimeout(resolve, 500))
      })

      await waitFor(() => {
        const bodyText = document.body.textContent || ''
        expect(bodyText).toContain("You're just getting started")
        expect(bodyText).toContain('to capture your first moment')
      }, { timeout: 3000 })

      unmountDashboard()

      // Test History empty state
      const { unmount: unmountHistory } = render(React.createElement(HistoryPage))
      
      await act(async () => {
        await new Promise(resolve => setTimeout(resolve, 500))
      })

      await waitFor(() => {
        const bodyText = document.body.textContent || ''
        // History opens on the Moments tab, which has its own gentle empty state
        expect(bodyText).toContain('Start capturing moments to see them here')
      }, { timeout: 3000 })

      unmountHistory()
    })

    it('should never suggest that more data is required to be useful', async () => {
      const { default: DashboardPage } = await import('@/app/dashboard/page')

      const { unmount } = render(React.createElement(DashboardPage))
      
      await act(async () => {
        await new Promise(resolve => setTimeout(resolve, 500))
      })

      await waitFor(() => {
        const bodyText = document.body.textContent || ''
        expect(bodyText.length).toBeGreaterThan(0)
        
        // Check for problematic language that suggests more data is needed
        const problematicPhrases = [
          /need more data/i,
          /not enough information/i,
          /add more events/i,
          /insufficient data/i,
          /more logging required/i,
          /need to track more/i,
          /log more activities/i
        ]

        problematicPhrases.forEach(phrase => {
          expect(bodyText).not.toMatch(phrase)
        })
      }, { timeout: 3000 })

      unmount()
    })

    it('should use encouraging and supportive language in empty states', async () => {
      const { default: DashboardPage } = await import('@/app/dashboard/page')

      const { unmount } = render(React.createElement(DashboardPage))
      
      await act(async () => {
        await new Promise(resolve => setTimeout(resolve, 500))
      })

      await waitFor(() => {
        const bodyText = document.body.textContent || ''
        expect(bodyText.length).toBeGreaterThan(0)

        // Should contain encouraging language from the actual rendered text
        const encouragingPhrases = [
          /You're just getting started/i,
          /We'll help you understand/i,
          /patterns.*develop/i,
          /Tap any button above/i,
          /make sense of it/i
        ]

        // At least one encouraging phrase should be present
        const hasEncouragingLanguage = encouragingPhrases.some(phrase => 
          phrase.test(bodyText)
        )
        
        expect(hasEncouragingLanguage).toBe(true)
      }, { timeout: 3000 })
      
      unmount()
    })

    it('should maintain gentle tone and avoid harsh language', async () => {
      const { default: DashboardPage } = await import('@/app/dashboard/page')

      const { unmount } = render(React.createElement(DashboardPage))
      
      await act(async () => {
        await new Promise(resolve => setTimeout(resolve, 500))
      })

      await waitFor(() => {
        const bodyText = document.body.textContent || ''
        expect(bodyText.length).toBeGreaterThan(0)

        // Should not contain harsh or clinical language in empty state contexts
        const harshWords = ['error', 'failed', 'missing', 'invalid', 'wrong', 'problem', 'issue']
        
        harshWords.forEach(word => {
          const regex = new RegExp(word, 'gi')
          const matches = bodyText.match(regex)
          if (matches) {
            // If harsh words appear, they should not be in encouraging contexts
            const lowerText = bodyText.toLowerCase()
            expect(lowerText).not.toMatch(new RegExp(`(getting started|help you|you're doing).*${word}`, 'i'))
            expect(lowerText).not.toMatch(new RegExp(`${word}.*(getting started|help you|you're doing)`, 'i'))
          }
        })
      }, { timeout: 3000 })

      unmount()
    })

    it('should provide actionable guidance without pressure', async () => {
      const { default: DashboardPage } = await import('@/app/dashboard/page')

      const { unmount } = render(React.createElement(DashboardPage))
      
      await act(async () => {
        await new Promise(resolve => setTimeout(resolve, 500))
      })

      await waitFor(() => {
        const bodyText = document.body.textContent || ''
        expect(bodyText.length).toBeGreaterThan(0)

        // Should not use pressure words in empty state contexts
        const pressureWords = ['must', 'should', 'need to', 'have to', 'required', 'necessary']
        
        pressureWords.forEach(word => {
          const regex = new RegExp(word, 'gi')
          const matches = bodyText.match(regex)
          if (matches) {
            // If pressure words appear, they should not be in empty state guidance contexts
            const lowerText = bodyText.toLowerCase()
            expect(lowerText).not.toMatch(new RegExp(`(getting started|help you|you're doing).*${word}`, 'i'))
            expect(lowerText).not.toMatch(new RegExp(`${word}.*(getting started|help you|you're doing)`, 'i'))
          }
        })
      }, { timeout: 3000 })

      unmount()
    })
  })
})