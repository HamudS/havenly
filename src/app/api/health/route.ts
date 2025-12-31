import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";

/**
 * Health check endpoint for monitoring and load balancers
 * Returns the health status of the application and its dependencies
 */
export async function GET() {
  const startTime = Date.now();
  const checks: Record<string, { status: "healthy" | "unhealthy" | "degraded"; latency?: number; error?: string }> = {};

  // Check database connection
  try {
    const dbStart = Date.now();
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.from("users").select("id").limit(1);
    
    if (error) {
      checks.database = { status: "unhealthy", error: error.message };
    } else {
      checks.database = { status: "healthy", latency: Date.now() - dbStart };
    }
  } catch (error) {
    checks.database = { 
      status: "unhealthy", 
      error: error instanceof Error ? error.message : "Unknown error" 
    };
  }

  // Check environment variables
  const requiredEnvVars = [
    "NEXT_PUBLIC_SUPABASE_URL",
    "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  ];
  
  const missingEnvVars = requiredEnvVars.filter((v) => !process.env[v]);
  
  if (missingEnvVars.length > 0) {
    checks.config = { 
      status: "unhealthy", 
      error: `Missing env vars: ${missingEnvVars.join(", ")}` 
    };
  } else {
    checks.config = { status: "healthy" };
  }

  // Check AI provider (optional)
  const hasAIProvider = !!(process.env.OPENROUTER_API_KEY || process.env.GEMINI_API_KEY);
  checks.ai = hasAIProvider 
    ? { status: "healthy" } 
    : { status: "degraded", error: "No AI provider configured" };

  // Check Redis (optional)
  const hasRedis = !!(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN);
  checks.redis = hasRedis 
    ? { status: "healthy" } 
    : { status: "degraded", error: "Redis not configured, using in-memory rate limiting" };

  // Determine overall status
  const statuses = Object.values(checks).map((c) => c.status);
  let overallStatus: "healthy" | "unhealthy" | "degraded" = "healthy";
  
  if (statuses.includes("unhealthy")) {
    overallStatus = "unhealthy";
  } else if (statuses.includes("degraded")) {
    overallStatus = "degraded";
  }

  const response = {
    status: overallStatus,
    timestamp: new Date().toISOString(),
    version: process.env.npm_package_version || "1.0.0",
    environment: process.env.NODE_ENV || "development",
    uptime: process.uptime(),
    latency: Date.now() - startTime,
    checks,
  };

  // Return appropriate status code
  const statusCode = overallStatus === "unhealthy" ? 503 : 200;

  return NextResponse.json(response, { status: statusCode });
}
