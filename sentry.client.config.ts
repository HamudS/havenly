/**
 * Sentry client-side configuration
 * This file configures the initialization of Sentry on the client.
 * The config you add here will be used whenever a users loads a page in their browser.
 * https://docs.sentry.io/platforms/javascript/guides/nextjs/
 */

import * as Sentry from "@sentry/nextjs"

// Only initialize Sentry in production or if explicitly enabled
const SENTRY_DSN = process.env.NEXT_PUBLIC_SENTRY_DSN
const isEnabled = process.env.NODE_ENV === 'production' && SENTRY_DSN

if (isEnabled) {
  Sentry.init({
    dsn: SENTRY_DSN,

    // Performance Monitoring
    tracesSampleRate: 0.1, // 10% of transactions for performance monitoring
    
    // Session Replay - capture 10% of sessions, 100% on error
    replaysSessionSampleRate: 0.1,
    replaysOnErrorSampleRate: 1.0,

    // Environment
    environment: process.env.NODE_ENV,
    
    // Release tracking (set via CI/CD)
    release: process.env.NEXT_PUBLIC_SENTRY_RELEASE,

    // Filter out sensitive data
    beforeSend(event) {
      // Don't send events in development
      if (process.env.NODE_ENV !== 'production') {
        return null
      }

      // Remove sensitive data from breadcrumbs
      if (event.breadcrumbs) {
        event.breadcrumbs = event.breadcrumbs.map(breadcrumb => {
          if (breadcrumb.data) {
            // Remove any potential PII
            delete breadcrumb.data.email
            delete breadcrumb.data.password
            delete breadcrumb.data.token
          }
          return breadcrumb
        })
      }

      return event
    },

    // Ignore common non-actionable errors
    ignoreErrors: [
      // Browser extensions
      /^chrome-extension:\/\//,
      /^moz-extension:\/\//,
      // Network errors that are expected
      'Network request failed',
      'Failed to fetch',
      'Load failed',
      // User-initiated navigation
      'AbortError',
      // Hydration errors (usually benign)
      'Hydration failed',
      'Text content does not match',
    ],

    // Integrations
    integrations: [
      Sentry.replayIntegration({
        // Mask all text and block all media for privacy
        maskAllText: true,
        blockAllMedia: true,
      }),
    ],
  })
}
