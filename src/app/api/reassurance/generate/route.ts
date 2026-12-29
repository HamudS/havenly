/**
 * AI Reassurance Generation API Route
 *
 * This endpoint generates calming, maternal reassurance for parents based on:
 * - Baby profile (age, name, feeding type)
 * - Recent activity patterns (feeds, naps, crying)
 * - Time of day context
 * - Optional moment context (category, selected sentence)
 *
 * Features:
 * - Moment-based reassurance: When called with moment context (category, textSnapshot),
 *   generates specific reassurance addressing the parent's concern
 * - General reassurance: When called without moment context, provides age-appropriate
 *   general support (for "Is today okay?" feature)
 * - Content filtering: Removes anxiety-inducing words (should, average, normal range, etc.)
 * - Calming tone: Always starts with calming phrases, maintains maternal supportive voice
 * - Freshness management: Prevents verbatim reuse across days
 * - Medical disclaimers: Includes appropriate disclaimers in all responses
 *
 * Requirements: 5.1, 5.2, 5.3, 5.7
 */

import { NextResponse, NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { DatabaseService } from "@/lib/database";
import { BabyProfile } from "@/types";
import crypto from "node:crypto";
import { createErrorResponse, withRetry } from "@/lib/error-handling";

// OpenRouter API configuration
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY || "";
const OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1/chat/completions";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const shouldGenerate = searchParams.get("generate") === "true";
  return handleReassuranceRequest(shouldGenerate);
}

export async function POST(request: NextRequest) {
  // POST can include moment context for immediate reassurance after moment capture
  try {
    const body = await request.json();
    return handleReassuranceRequest(true, body);
  } catch {
    // If no body or invalid JSON, treat as general reassurance
    return handleReassuranceRequest(true);
  }
}

async function handleReassuranceRequest(
  shouldGenerate: boolean = false,
  momentContext?: {
    category?: string;
    textSnapshot?: string;
    momentId?: string;
  },
) {
  try {
    const supabase = await createSupabaseServerClient();

    // Get the authenticated user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      const { response } = createErrorResponse(
        "Let's get you signed in to continue",
        401,
        "auth",
      );
      return response;
    }

    // Get user's baby profiles with retry logic
    const babyProfiles = await withRetry(
      () => DatabaseService.getBabyProfilesForUser(user.id),
      2,
    );

    if (babyProfiles.length === 0) {
      const { response } = createErrorResponse(
        "Let's finish setting up your baby's profile first",
        400,
        "baby-setup",
      );
      return response;
    }

    // Use the first baby profile (MVP assumes single baby per user)
    const babyProfile = babyProfiles[0];

    // Get recent events for the WHOLE DAY (since midnight LOCAL time)
    const now = new Date();
    const startOfDay = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      0,
      0,
      0,
      0,
    );

    const recentEvents = await withRetry(
      () =>
        DatabaseService.getEventsForBaby(
          babyProfile.id,
          user.id,
          500,
          startOfDay,
        ),
      2,
    );

    // Count events by type for context
    const feedEvents = recentEvents.filter((e) => e.type === "feed");
    const napStartEvents = recentEvents.filter((e) => e.type === "nap_start");
    const cryEvents = recentEvents.filter((e) => e.type === "cry");

    // Calculate baby age in days
    const ageInDays = Math.floor(
      (now.getTime() - babyProfile.birthDate.getTime()) / (1000 * 60 * 60 * 24),
    );

    // If not generating new, try to return the last saved reassurance
    if (!shouldGenerate) {
      const savedReassurances = await DatabaseService.getReassurancesForUser(
        user.id,
        1,
      );

      if (savedReassurances.length > 0) {
        const lastReassurance = savedReassurances[0];

        return NextResponse.json({
          success: true,
          reassurance: lastReassurance.reassurance,
          explanation: lastReassurance.explanation,
          suggestion: {
            title: lastReassurance.suggestionTitle,
            description: lastReassurance.suggestionDescription,
          },
          cached: true,
          disclaimer: {
            title: "Gentle Reminder",
            message:
              "This is supportive guidance, not medical advice. Always consult your pediatrician for health concerns.",
          },
          context: {
            babyAgeWeeks: Math.floor(ageInDays / 7),
            feedingType: babyProfile.feedingType || "mixed",
            recentPatterns: {
              feedsLast24h: feedEvents.length,
              napsLast24h: napStartEvents.length,
              criesLast24h: cryEvents.length,
            },
          },
        });
      }
      // If no saved reassurance, fall through to generate one
    }

    // Determine time of day
    const currentHour = now.getHours();
    let timeOfDay: "morning" | "afternoon" | "evening" | "night";
    if (currentHour >= 6 && currentHour < 12) {
      timeOfDay = "morning";
    } else if (currentHour >= 12 && currentHour < 17) {
      timeOfDay = "afternoon";
    } else if (currentHour >= 17 && currentHour < 22) {
      timeOfDay = "evening";
    } else {
      timeOfDay = "night";
    }

    // Create context hash for freshness management
    const today = new Date().toDateString();
    const contextForHash = {
      babyId: babyProfile.id,
      date: today,
      ageInDays,
      timeOfDay,
      eventCount: recentEvents.length,
      eventTypes: Array.from(new Set(recentEvents.map((e) => e.type))).sort(),
    };
    const contextHash = crypto
      .createHash("sha256")
      .update(JSON.stringify(contextForHash))
      .digest("hex");

    // Generate AI response with retry logic
    const aiResponse = await withRetry(
      () =>
        generateReassuranceResponse({
          babyProfile,
          recentEvents,
          ageInDays,
          timeOfDay,
          momentContext, // Pass moment context if provided
        }),
      2,
    );

    // Store interaction metadata for freshness management
    await DatabaseService.createReassuranceMetadata(
      babyProfile.id,
      user.id,
      contextHash,
    );

    // Save the reassurance for history (non-blocking - don't fail if table doesn't exist)
    try {
      await DatabaseService.saveReassurance({
        babyId: babyProfile.id,
        userId: user.id,
        reassurance: aiResponse.reassurance,
        explanation: aiResponse.explanation,
        suggestionTitle: aiResponse.suggestion.title,
        suggestionDescription: aiResponse.suggestion.description,
        babyAgeWeeks: Math.floor(ageInDays / 7),
        feedingType: babyProfile.feedingType || "mixed",
        feedsLast24h: feedEvents.length,
        napsLast24h: napStartEvents.length,
        criesLast24h: cryEvents.length,
      });
    } catch (saveError) {
      console.error("Failed to save reassurance to history:", saveError);
      // Continue anyway - saving to history is not critical
    }

    return NextResponse.json({
      success: true,
      reassurance: aiResponse.reassurance,
      explanation: aiResponse.explanation,
      suggestion: aiResponse.suggestion,
      cached: false,
      disclaimer: {
        title: "Gentle Reminder",
        message:
          "This is supportive guidance, not medical advice. Always consult your pediatrician for health concerns.",
      },
      context: {
        babyAgeWeeks: Math.floor(ageInDays / 7),
        feedingType: babyProfile.feedingType || "mixed",
        recentPatterns: {
          feedsLast24h: feedEvents.length,
          napsLast24h: napStartEvents.length,
          criesLast24h: cryEvents.length,
        },
      },
    });
  } catch (error) {
    console.error("Error generating reassurance:", error);

    // Fallback response for any errors
    const fallbackBabyProfile = {
      id: "",
      name: undefined,
      birthDate: new Date(),
      feedingType: "mixed" as const,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    const fallbackResponse = getStructuredFallback(
      fallbackBabyProfile,
      30, // assume ~1 month old
      "afternoon",
      "general parenting",
    );

    return NextResponse.json({
      success: true,
      reassurance: fallbackResponse.reassurance,
      explanation: fallbackResponse.explanation,
      suggestion: fallbackResponse.suggestion,
      fallback: true,
      disclaimer: {
        title: "Gentle Reminder",
        message:
          "This is supportive guidance, not medical advice. Always consult your pediatrician for health concerns.",
      },
      context: {
        babyAgeWeeks: 0,
        feedingType: "mixed",
        recentPatterns: {
          feedsLast24h: 0,
          napsLast24h: 0,
          criesLast24h: 0,
        },
      },
    });
  }
}

// Dynamic calming phrases to avoid repetition
const CALMING_PHRASES = [
  "Take a deep breath.",
  "Let yourself relax for a moment.",
  "You can exhale now.",
  "Give yourself a moment of peace.",
  "Let your shoulders drop.",
  "You deserve this quiet moment.",
  "Pause and be gentle with yourself.",
  "Allow yourself to feel calm.",
  "This moment is yours.",
  "Let go of any tension you're holding.",
];

function getRandomCalmingPhrase(): string {
  const index =
    Math.floor(Date.now() / (1000 * 60 * 30)) % CALMING_PHRASES.length; // Changes every 30 minutes
  return CALMING_PHRASES[index];
}

interface ReassuranceContext {
  babyProfile: BabyProfile;
  recentEvents: any[];
  ageInDays: number;
  timeOfDay: "morning" | "afternoon" | "evening" | "night";
  momentContext?: {
    category?: string;
    textSnapshot?: string;
    momentId?: string;
  };
}

interface StructuredReassurance {
  reassurance: string;
  explanation: string;
  suggestion: {
    title: string;
    description: string;
  };
}

async function generateReassuranceResponse(
  context: ReassuranceContext,
): Promise<StructuredReassurance> {
  const { babyProfile, recentEvents, ageInDays, timeOfDay, momentContext } =
    context;

  // Create age-appropriate context
  let ageContext = "";
  const ageWeeks = Math.floor(ageInDays / 7);
  if (ageInDays < 7) {
    ageContext = "newborn (first week)";
  } else if (ageInDays < 30) {
    ageContext = `${ageWeeks} week${ageWeeks === 1 ? "" : "s"} old`;
  } else if (ageInDays < 365) {
    const months = Math.floor(ageInDays / 30);
    ageContext = `${months} month${months === 1 ? "" : "s"} old`;
  } else {
    const years = Math.floor(ageInDays / 365);
    ageContext = `${years} year${years === 1 ? "" : "s"} old`;
  }

  // Analyze recent events for patterns
  const feedEvents = recentEvents.filter((e) => e.type === "feed");
  const napStartEvents = recentEvents.filter((e) => e.type === "nap_start");
  const cryEvents = recentEvents.filter((e) => e.type === "cry");

  // Build detailed activity summary
  const activityDetails = [];
  if (feedEvents.length > 0)
    activityDetails.push(
      `${feedEvents.length} feeding${feedEvents.length > 1 ? "s" : ""}`,
    );
  if (napStartEvents.length > 0)
    activityDetails.push(
      `${napStartEvents.length} nap${napStartEvents.length !== 1 ? "s" : ""}`,
    );
  if (cryEvents.length > 0)
    activityDetails.push(
      `${cryEvents.length} fussy moment${cryEvents.length > 1 ? "s" : ""}`,
    );

  const eventSummary =
    activityDetails.length > 0
      ? `In the last 24 hours: ${activityDetails.join(", ")}`
      : "No recent activity logged yet";

  // Determine primary concern based on moment context or activity
  let primaryConcern = "general parenting";
  let momentDetails = "";

  if (momentContext?.category && momentContext?.textSnapshot) {
    // Use moment context to determine primary concern
    const categoryMap: Record<string, string> = {
      feed: "feeding",
      sleep: "sleep patterns",
      cry: "fussiness and crying",
      uncertain: "general parenting concerns",
    };
    primaryConcern = categoryMap[momentContext.category] || "general parenting";
    momentDetails = `\n- Parent's concern: "${momentContext.textSnapshot}"\n- Moment category: ${momentContext.category}`;
  } else {
    // Fall back to activity-based concern detection
    if (cryEvents.length >= 3) primaryConcern = "fussiness and crying";
    else if (napStartEvents.length < 2 && ageInDays > 7)
      primaryConcern = "sleep patterns";
    else if (feedEvents.length > 10) primaryConcern = "frequent feeding";
    else if (feedEvents.length < 4 && ageInDays < 30)
      primaryConcern = "feeding frequency";
  }

  const prompt = `You are a warm, experienced maternal figure providing emotional support to a first-time parent. Generate a structured JSON response with three sections.

CONTEXT:
- Baby name: ${babyProfile.name || "Baby"}
- Baby age: ${ageContext} (${ageInDays} days old)
- Feeding type: ${babyProfile.feedingType || "mixed"}
- Time of day: ${timeOfDay}
- ${eventSummary}${momentDetails}
- Primary concern area: ${primaryConcern}

TONE GUIDELINES (CRITICAL - MUST FOLLOW):
- Warm, gentle, and reassuring like a wise grandmother
- Never use clinical or anxiety-inducing language
- STRICTLY AVOID these words: "should", "normal range", "average", "typical", "concerning", "worry", "problem", "issue"
- Focus on emotional comfort, not medical advice
- Celebrate the parent's efforts
- Use calming, maternal language throughout
- Start with a calming opening statement

RESPONSE FORMAT (JSON):
{
  "reassurance": "2-3 sentences for the 'All is Well' section. MUST start with a calming phrase like 'Take a deep breath' or 'Let yourself relax'. Acknowledge what they're experiencing is common for a ${ageContext} baby. End with affirmation that they're doing great. ${momentContext?.textSnapshot ? `Address their specific concern: "${momentContext.textSnapshot}"` : ""}",
  "explanation": "2-3 sentences for 'Why is this happening?' section. Explain the developmental reason behind what they're experiencing in simple, reassuring terms. Focus on ${primaryConcern}. Make it educational but gentle. Avoid medical jargon.",
  "suggestion": {
    "title": "Short actionable title (4-6 words) for 'One thing to try'",
    "description": "1-2 sentences with a specific, gentle suggestion relevant to ${primaryConcern} and ${timeOfDay} time. Make it practical and easy to try. Keep it simple and non-prescriptive."
  }
}

Generate a fresh, personalized response. Do not use generic phrases. Make it feel like advice from someone who truly cares.`;

  try {
    const response = await fetch(OPENROUTER_BASE_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer":
          process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
        "X-Title": "Havenly Baby Tracker",
      },
      body: JSON.stringify({
        model: "google/gemini-2.0-flash-001",
        messages: [
          {
            role: "user",
            content:
              prompt +
              "\n\nRespond ONLY with valid JSON, no markdown or extra text.",
          },
        ],
        max_tokens: 500,
        temperature: 0.85,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error("OpenRouter API error:", response.status, errorData);
      throw new Error(`OpenRouter API error: ${response.status}`);
    }

    const data = await response.json();
    let responseText = data.choices?.[0]?.message?.content?.trim();

    if (!responseText) {
      throw new Error("No response from AI");
    }

    // Clean up response - remove markdown code blocks if present
    responseText = responseText
      .replace(/```json\n?/g, "")
      .replace(/```\n?/g, "")
      .trim();

    // Parse JSON response
    const parsed = JSON.parse(responseText) as StructuredReassurance;

    // Content filtering - remove anxiety-inducing words
    const filterAnxietyWords = (text: string): string => {
      const anxietyWords = [
        { word: "should", replacement: "could" },
        { word: "average", replacement: "common" },
        { word: "normal range", replacement: "common range" },
        { word: "typical range", replacement: "common range" },
        { word: "expected", replacement: "common" },
        { word: "concerning", replacement: "noteworthy" },
        { word: "worry", replacement: "notice" },
        { word: "problem", replacement: "situation" },
        { word: "issue", replacement: "situation" },
      ];

      let filtered = text;
      anxietyWords.forEach(({ word, replacement }) => {
        const regex = new RegExp(`\\b${word}\\b`, "gi");
        filtered = filtered.replace(regex, replacement);
      });

      return filtered;
    };

    return {
      reassurance: filterAnxietyWords(parsed.reassurance || ""),
      explanation: filterAnxietyWords(parsed.explanation || ""),
      suggestion: {
        title: parsed.suggestion?.title || "Take a gentle moment",
        description: filterAnxietyWords(parsed.suggestion?.description || ""),
      },
    };
  } catch (error) {
    console.error("OpenRouter API error:", error);

    // Return structured fallback
    return getStructuredFallback(
      babyProfile,
      ageInDays,
      timeOfDay,
      primaryConcern,
    );
  }
}

function getStructuredFallback(
  babyProfile: BabyProfile,
  ageInDays: number,
  timeOfDay: string,
  primaryConcern: string,
): StructuredReassurance {
  const babyName = babyProfile.name || "your little one";
  const calmingPhrase = getRandomCalmingPhrase();

  // Age-based reassurance
  let reassurance = "";
  let explanation = "";

  if (ageInDays < 14) {
    reassurance = `${calmingPhrase} What you're seeing with ${babyName} is completely natural for a newborn still adjusting to the world. Every moment of care you provide is exactly what they need. You're doing beautifully.`;
    explanation = `In these first two weeks, ${babyName} is making the biggest transition of their life - from the cozy womb to the big world. Their sleep, feeding, and fussiness patterns are all part of this adjustment. It's a lot for both of you, and that's okay.`;
  } else if (ageInDays < 42) {
    reassurance = `${calmingPhrase} What you're experiencing with ${babyName} is so common at this age. Many parents go through exactly this around the 4-6 week mark. You're navigating it with love and patience.`;
    explanation = `Around this age, babies often go through what's called "peak fussiness." ${babyName}'s nervous system is developing rapidly, making them more aware of everything around them. This phase passes, usually within a week or two.`;
  } else if (ageInDays < 90) {
    reassurance = `${calmingPhrase} ${babyName} is growing and changing so much right now, and what you're seeing is part of that beautiful development. You're providing exactly the stability and love they need.`;
    explanation = `At this stage, ${babyName} is developing their own unique rhythm and personality. They're learning to self-soothe and becoming more interactive. Some days feel easier than others, and that's perfectly natural.`;
  } else {
    reassurance = `${calmingPhrase} ${babyName} is thriving under your care. What you're experiencing is a natural part of their growth journey. You know your baby best, and you're doing an amazing job.`;
    explanation = `As ${babyName} grows, they become more curious and engaged with the world. This can mean changes in sleep, feeding, and mood as they develop new skills. Each phase brings new joys and challenges.`;
  }

  // Context-based suggestion
  let suggestion = { title: "", description: "" };

  if (primaryConcern === "fussiness and crying") {
    suggestion = {
      title: "Try gentle motion",
      description: `When ${babyName} is fussy, try gentle swaying or rocking. The rhythmic motion often reminds babies of the womb and can be very soothing.`,
    };
  } else if (primaryConcern === "sleep patterns") {
    suggestion = {
      title: "Watch for sleepy cues",
      description: `Look for ${babyName}'s early tired signs - yawning, eye rubbing, or turning away. Catching these early makes settling much easier.`,
    };
  } else if (timeOfDay === "night") {
    suggestion = {
      title: "Keep it calm and dim",
      description: `During nighttime care, keep lights low and interactions quiet. This helps ${babyName} understand it's still sleep time.`,
    };
  } else if (timeOfDay === "morning") {
    suggestion = {
      title: "Embrace natural light",
      description: `Let ${babyName} experience natural morning light. It helps set their internal clock and can improve sleep patterns over time.`,
    };
  } else {
    suggestion = {
      title: "Take a moment for you",
      description: `It's okay to put ${babyName} in a safe place and step away for a few minutes when you need to. A short break helps you reset.`,
    };
  }

  return { reassurance, explanation, suggestion };
}
