/**
 * Sentry server-side configuration
 * This file configures the initialization of Sentry on the server.
 * The config you add here will be used whenever the server handles a request.
 * https://docs.sentry.io/platforms/javascript/guides/nextjs/
 */

import * as Sentry from "@sentry/nextjs"

// Only initialize Sentry in production or if explicitly enabled
const SENTRY_DSN = process.env.SENTRY_DSN || process.env.NEXT_PUBLIC_SENTRY_DSN
const isEnabled = process.env.NODE_ENV === 'production' && SENTRY_DSN

if (isEnabled) {
  Sentry.init({
    dsn: SENTRY_DSN,

    // Performance Monitoring
    tracesSampleRate: 0.1, // 10% of transactions

    // Environment
    environment: process.env.NODE_ENV,
    
    // Release tracking
    release: process.env.SENTRY_RELEASE || process.env.NEXT_PUBLIC_SENTRY_RELEASE,

    // Filter out sensitive data
    beforeSend(event) {
      // Don't send events in development
      if (process.env.NODE_ENV !== 'production') {
        return null
      }

      // Scrub sensitive data from request
      if (event.request) {
        // Remove cookies
        delete event.request.cookies
        
        // Remove authorization headers
        if (event.request.headers) {
          delete event.request.headers['authorization']
          delete event.request.headers['cookie']
        }
        
        // Scrub sensitive query params (handle both string and array formats)
        if (event.request.query_string) {
          if (typeof event.request.query_string === 'string') {
            event.request.query_string = event.request.query_string
              .replace(/token=[^&]*/g, 'token=[REDACTED]')
              .replace(/code=[^&]*/g, 'code=[REDACTED]')
          }
          // If it's an array format, filter sensitive params
          if (Array.isArray(event.request.query_string)) {
            event.request.query_string = event.request.query_string.map(([key, value]) => {
              if (key === 'token' || key === 'code') {
                return [key, '[REDACTED]']
              }
              return [key, value]
            }) as [string, string][]
          }
        }
      }

      // Remove user email for privacy
      if (event.user) {
        delete event.user.email
      }

      return event
    },

    // Ignore common non-actionable errors
    ignoreErrors: [
      'ECONNRESET',
      'ETIMEDOUT',
      'ENOTFOUND',
      // Supabase auth errors that are expected
      'Auth session missing',
      'Invalid Refresh Token',
    ],
  })
}
