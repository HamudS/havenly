/**
 * Structured logging for Havenly
 * Uses Pino for high-performance JSON logging
 * 
 * In production, logs should be sent to a log aggregation service
 * (e.g., Datadog, Logtail, AWS CloudWatch)
 */

import pino from 'pino'

// Determine log level based on environment
const getLogLevel = (): string => {
  if (process.env.LOG_LEVEL) return process.env.LOG_LEVEL
  if (process.env.NODE_ENV === 'production') return 'info'
  if (process.env.NODE_ENV === 'test') return 'silent'
  return 'debug'
}

// Create base logger configuration
const baseConfig: pino.LoggerOptions = {
  level: getLogLevel(),
  base: {
    env: process.env.NODE_ENV || 'development',
    service: 'havenly-api',
  },
  timestamp: pino.stdTimeFunctions.isoTime,
  formatters: {
    level: (label) => ({ level: label }),
  },
  // Redact sensitive fields
  redact: {
    paths: [
      'req.headers.authorization',
      'req.headers.cookie',
      'password',
      'token',
      'accessToken',
      'refreshToken',
      'apiKey',
      'email', // Redact email for privacy
      '*.email',
      '*.password',
      '*.token',
    ],
    censor: '[REDACTED]',
  },
}

// Development: pretty print logs
// Production: JSON logs for log aggregation
const isDev = process.env.NODE_ENV !== 'production'

const logger = isDev
  ? pino({
      ...baseConfig,
      transport: {
        target: 'pino-pretty',
        options: {
          colorize: true,
          translateTime: 'SYS:standard',
          ignore: 'pid,hostname',
        },
      },
    })
  : pino(baseConfig)

/**
 * Create a child logger with additional context
 */
export function createLogger(context: Record<string, unknown>) {
  return logger.child(context)
}

/**
 * Request logger - creates a logger with request context
 */
export function createRequestLogger(req: {
  method?: string
  url?: string
  headers?: Record<string, string | string[] | undefined>
  ip?: string
}) {
  const requestId = crypto.randomUUID()
  
  return logger.child({
    requestId,
    method: req.method,
    url: req.url,
    ip: req.ip || req.headers?.['x-forwarded-for'] || 'unknown',
    userAgent: req.headers?.['user-agent'],
  })
}

/**
 * Log levels and their use cases:
 * 
 * - fatal: Application crash, unrecoverable errors
 * - error: Operation failed, needs attention
 * - warn: Unexpected but handled, potential issues
 * - info: Normal operations, key events
 * - debug: Detailed debugging information
 * - trace: Very detailed tracing (rarely used)
 */

// Convenience exports for common logging patterns
export const log = {
  /**
   * Log an API request
   */
  request: (method: string, path: string, meta?: Record<string, unknown>) => {
    logger.info({ type: 'request', method, path, ...meta }, `${method} ${path}`)
  },

  /**
   * Log an API response
   */
  response: (method: string, path: string, status: number, duration: number, meta?: Record<string, unknown>) => {
    const level = status >= 500 ? 'error' : status >= 400 ? 'warn' : 'info'
    logger[level](
      { type: 'response', method, path, status, duration, ...meta },
      `${method} ${path} ${status} ${duration}ms`
    )
  },

  /**
   * Log an authentication event
   */
  auth: (event: 'login' | 'logout' | 'signup' | 'refresh' | 'failed', userId?: string, meta?: Record<string, unknown>) => {
    logger.info({ type: 'auth', event, userId, ...meta }, `Auth: ${event}`)
  },

  /**
   * Log a database operation
   */
  db: (operation: string, table: string, duration?: number, meta?: Record<string, unknown>) => {
    logger.debug({ type: 'db', operation, table, duration, ...meta }, `DB: ${operation} ${table}`)
  },

  /**
   * Log an external API call
   */
  external: (service: string, operation: string, duration?: number, success?: boolean, meta?: Record<string, unknown>) => {
    const level = success === false ? 'error' : 'info'
    logger[level](
      { type: 'external', service, operation, duration, success, ...meta },
      `External: ${service} ${operation}`
    )
  },

  /**
   * Log a business event
   */
  event: (name: string, meta?: Record<string, unknown>) => {
    logger.info({ type: 'event', name, ...meta }, `Event: ${name}`)
  },

  /**
   * Log an error with stack trace
   */
  error: (error: Error | unknown, context?: string, meta?: Record<string, unknown>) => {
    const err = error instanceof Error ? error : new Error(String(error))
    logger.error(
      { type: 'error', context, error: { message: err.message, stack: err.stack, name: err.name }, ...meta },
      `Error${context ? ` in ${context}` : ''}: ${err.message}`
    )
  },

  /**
   * Log a warning
   */
  warn: (message: string, meta?: Record<string, unknown>) => {
    logger.warn({ type: 'warning', ...meta }, message)
  },

  /**
   * Log debug information
   */
  debug: (message: string, meta?: Record<string, unknown>) => {
    logger.debug({ type: 'debug', ...meta }, message)
  },

  /**
   * Log security-related events (rate limiting, suspicious activity)
   */
  security: (event: string, meta?: Record<string, unknown>) => {
    logger.warn({ type: 'security', event, ...meta }, `Security: ${event}`)
  },

  /**
   * Log performance metrics
   */
  perf: (operation: string, duration: number, meta?: Record<string, unknown>) => {
    const level = duration > 1000 ? 'warn' : 'debug'
    logger[level](
      { type: 'performance', operation, duration, ...meta },
      `Perf: ${operation} took ${duration}ms`
    )
  },
}

// Export the base logger for advanced use cases
export default logger
