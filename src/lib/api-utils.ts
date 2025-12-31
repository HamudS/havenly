/**
 * API utilities for Havenly
 * Provides common functionality for API routes
 */

import { NextRequest, NextResponse } from "next/server";
import { log } from "./logger";
import { checkRateLimitAsync, applySecurityHeaders, rateLimits } from "./security";
import { createErrorResponse, ERROR_CODES, type ErrorCode } from "./error-handling";

// API version
export const API_VERSION = "1.0.0";

// Request context type
export interface ApiContext {
  requestId: string;
  startTime: number;
  ip: string;
  userAgent: string;
}

/**
 * Create API context from request
 */
export function createApiContext(request: NextRequest): ApiContext {
  return {
    requestId: crypto.randomUUID(),
    startTime: Date.now(),
    ip: request.headers.get("x-forwarded-for") || 
        request.headers.get("x-real-ip") || 
        "unknown",
    userAgent: request.headers.get("user-agent") || "unknown",
  };
}

/**
 * Standard API response wrapper
 */
export function apiResponse<T>(
  data: T,
  status: number = 200,
  headers?: Record<string, string>
): NextResponse {
  const response = NextResponse.json(
    {
      success: true,
      data,
      meta: {
        version: API_VERSION,
        timestamp: new Date().toISOString(),
      },
    },
    { status }
  );

  // Apply security headers
  applySecurityHeaders(response);

  // Apply custom headers
  if (headers) {
    Object.entries(headers).forEach(([key, value]) => {
      response.headers.set(key, value);
    });
  }

  return response;
}

/**
 * Standard API error response
 */
export function apiError(
  message: string,
  status: number = 500,
  code?: ErrorCode,
  details?: Record<string, unknown>
): NextResponse {
  const { response } = createErrorResponse(message, status, undefined, code);
  
  // Convert to NextResponse and add details
  const body = JSON.parse(new TextDecoder().decode(
    new Uint8Array(/* response body would go here */)
  ));
  
  const nextResponse = NextResponse.json(
    {
      success: false,
      error: message,
      code: code || ERROR_CODES.UNKNOWN_ERROR,
      details,
      meta: {
        version: API_VERSION,
        timestamp: new Date().toISOString(),
      },
    },
    { status }
  );

  applySecurityHeaders(nextResponse);
  return nextResponse;
}

/**
 * Rate limit middleware
 */
export async function withRateLimit(
  request: NextRequest,
  type: "auth" | "logging" | "reassurance",
  handler: () => Promise<NextResponse>
): Promise<NextResponse> {
  const ip = request.headers.get("x-forwarded-for") || 
             request.headers.get("x-real-ip") || 
             "unknown";

  const rateLimit = await checkRateLimitAsync(ip, type);

  if (!rateLimit.allowed) {
    log.security("rate_limit_exceeded", { ip, type });
    
    const response = NextResponse.json(
      {
        success: false,
        error: "Too many requests. Please try again in a moment.",
        code: ERROR_CODES.RATE_LIMITED,
        retryAfter: Math.ceil((rateLimit.resetTime - Date.now()) / 1000),
      },
      { status: 429 }
    );

    // Add rate limit headers
    Object.entries(rateLimit.headers).forEach(([key, value]) => {
      response.headers.set(key, value);
    });

    applySecurityHeaders(response);
    return response;
  }

  // Execute handler
  const response = await handler();

  // Add rate limit headers to successful response
  Object.entries(rateLimit.headers).forEach(([key, value]) => {
    response.headers.set(key, value);
  });

  return response;
}

/**
 * Request logging middleware
 */
export function withLogging(
  request: NextRequest,
  context: ApiContext,
  handler: () => Promise<NextResponse>
): Promise<NextResponse> {
  const { method } = request;
  const path = new URL(request.url).pathname;

  log.request(method, path, { requestId: context.requestId, ip: context.ip });

  return handler().then((response) => {
    const duration = Date.now() - context.startTime;
    log.response(method, path, response.status, duration, { requestId: context.requestId });
    
    // Add request ID to response headers
    response.headers.set("X-Request-ID", context.requestId);
    
    return response;
  });
}

/**
 * Parse and validate JSON body
 */
export async function parseJsonBody<T>(
  request: NextRequest,
  validator?: (data: unknown) => { success: boolean; data?: T; error?: string }
): Promise<{ success: true; data: T } | { success: false; error: string }> {
  try {
    const body = await request.json();

    if (validator) {
      const result = validator(body);
      if (!result.success) {
        return { success: false, error: result.error || "Invalid request body" };
      }
      return { success: true, data: result.data as T };
    }

    return { success: true, data: body as T };
  } catch {
    return { success: false, error: "Invalid JSON body" };
  }
}

/**
 * Get pagination parameters from request
 */
export function getPaginationParams(request: NextRequest): {
  page: number;
  limit: number;
  offset: number;
} {
  const searchParams = request.nextUrl.searchParams;
  
  const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
  const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") || "20", 10)));
  const offset = (page - 1) * limit;

  return { page, limit, offset };
}

/**
 * Create paginated response
 */
export function paginatedResponse<T>(
  data: T[],
  total: number,
  page: number,
  limit: number
): NextResponse {
  const totalPages = Math.ceil(total / limit);
  
  return apiResponse({
    items: data,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasMore: page < totalPages,
    },
  });
}
