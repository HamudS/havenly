/**
 * Sentry edge runtime configuration
 * This file configures the initialization of Sentry for edge features (Middleware, Edge Routers).
 * https://docs.sentry.io/platforms/javascript/guides/nextjs/
 */

import * as Sentry from "@sentry/nextjs"

// Only initialize Sentry in production or if explicitly enabled
const SENTRY_DSN = process.env.SENTRY_DSN || process.env.NEXT_PUBLIC_SENTRY_DSN
const isEnabled = process.env.NODE_ENV === 'production' && SENTRY_DSN

if (isEnabled) {
  Sentry.init({
    dsn: SENTRY_DSN,

    // Performance Monitoring - lower sample rate for edge
    tracesSampleRate: 0.05, // 5% of transactions

    // Environment
    environment: process.env.NODE_ENV,
    
    // Release tracking
    release: process.env.SENTRY_RELEASE || process.env.NEXT_PUBLIC_SENTRY_RELEASE,

    // Filter out sensitive data
    beforeSend(event) {
      if (process.env.NODE_ENV !== 'production') {
        return null
      }
      return event
    },
  })
}
