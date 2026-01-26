/**
 * Secondary Reassurance API Route (Task 9.4)
 *
 * This endpoint handles "Is today okay?" requests - providing reassurance
 * without requiring a moment log. Uses only baby age and time of day for context.
 *
 * Requirements: 7.1, 7.2
 * - Generate reassurance using only baby age and time of day context
 * - Provide age-appropriate general reassurance
 * - Do not require a moment log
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
  return handleSecondaryReassurance();
}

export async function POST(request: NextRequest) {
  return handleSecondaryReassurance();
}

async function handleSecondaryReassurance() {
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

    // Calculate baby age in days
    const now = new Date();
    const ageInDays = Math.floor(
      (now.getTime() - babyProfile.birthDate.getTime()) / (1000 * 60 * 60 * 24),
    );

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
      type: "secondary",
    };
    const contextHash = crypto
      .createHash("sha256")
      .update(JSON.stringify(contextForHash))
      .digest("hex");

    // Generate AI response with retry logic
    const aiResponse = await withRetry(
      () =>
        generateSecondaryReassurance({
          babyProfile,
          ageInDays,
          timeOfDay,
        }),
      2,
    );

    // Store interaction metadata for freshness management
    await DatabaseService.createReassuranceMetadata(
      babyProfile.id,
      user.id,
      contextHash,
    );

    // Save the reassurance for history (non-blocking)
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
        feedsLast24h: 0,
        napsLast24h: 0,
        criesLast24h: 0,
      });
    } catch (saveError) {
      console.error("Failed to save reassurance to history:", saveError);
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
        timeOfDay,
        isSecondary: true,
      },
    });
  } catch (error) {
    console.error("Error generating secondary reassurance:", error);

    // Fallback response
    return NextResponse.json({
      success: true,
      reassurance:
        "Take a deep breath. You're doing an amazing job caring for your baby. Whatever you're feeling right now is valid, and you're not alone in this journey.",
      explanation:
        "Parenting is filled with moments of uncertainty, and that's completely natural. Every parent has days where they just need a little reassurance that everything is okay.",
      suggestion: {
        title: "Give yourself a moment",
        description:
          "Take a few deep breaths, maybe step outside for some fresh air, or simply pause and acknowledge how much you're doing for your little one.",
      },
      fallback: true,
      disclaimer: {
        title: "Gentle Reminder",
        message:
          "This is supportive guidance, not medical advice. Always consult your pediatrician for health concerns.",
      },
      context: {
        babyAgeWeeks: 0,
        feedingType: "mixed",
        timeOfDay: "afternoon",
        isSecondary: true,
      },
    });
  }
}

// Dynamic calming phrases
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
    Math.floor(Date.now() / (1000 * 60 * 30)) % CALMING_PHRASES.length;
  return CALMING_PHRASES[index];
}

interface SecondaryReassuranceContext {
  babyProfile: BabyProfile;
  ageInDays: number;
  timeOfDay: "morning" | "afternoon" | "evening" | "night";
}

interface StructuredReassurance {
  reassurance: string;
  explanation: string;
  suggestion: {
    title: string;
    description: string;
  };
}

async function generateSecondaryReassurance(
  context: SecondaryReassuranceContext,
): Promise<StructuredReassurance> {
  const { babyProfile, ageInDays, timeOfDay } = context;

  // Create age-appropriate context
  let ageContext = "";
  let ageWeeks = Math.floor(ageInDays / 7);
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

  // Time-specific context
  const timeContextMap: Record<string, string> = {
    morning: "starting the day",
    afternoon: "in the middle of the day",
    evening: "winding down for the evening",
    night: "during the night hours (which can be the hardest)",
  };

  const prompt = `You are a warm, experienced maternal figure providing emotional support to a first-time parent who just asked "Is today okay?" without logging a specific concern.

CONTEXT:
- Baby name: ${babyProfile.name || "Baby"}
- Baby age: ${ageContext} (${ageInDays} days old)
- Feeding type: ${babyProfile.feedingType || "mixed"}
- Time of day: ${timeOfDay} (${timeContextMap[timeOfDay]})
- Note: Parent is checking in without a specific concern - provide general reassurance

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
  "reassurance": "2-3 sentences for general 'Is today okay?' reassurance. MUST start with a calming phrase like 'Take a deep breath' or 'Let yourself relax'. Provide age-appropriate reassurance for a ${ageContext} baby. Acknowledge that checking in is a sign of a caring parent. End with affirmation.",
  "explanation": "2-3 sentences about what's developmentally happening for a ${ageContext} baby. Focus on the positive and reassuring aspects. Make it educational but gentle. Avoid medical jargon.",
  "suggestion": {
    "title": "Short actionable title (4-6 words) for 'One thing to try'",
    "description": "1-2 sentences with a gentle self-care or bonding suggestion appropriate for ${timeOfDay}. Keep it simple and non-prescriptive."
  }
}

Generate a fresh, personalized response. Make it feel like advice from someone who truly cares.`;

  try {
    const response = await fetch(OPENROUTER_BASE_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer":
          process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
        "X-Title": "Havenly - Parent Reassurance",
      },
      body: JSON.stringify({
        model: "openai/gpt-4o-mini",
        messages: [
          {
            role: "system",
            content:
              "You are a warm, nurturing assistant that provides calming reassurance to new parents. Always respond in valid JSON format.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        temperature: 0.7,
        max_tokens: 500,
        response_format: { type: "json_object" },
      }),
    });

    if (!response.ok) {
      throw new Error(`AI API error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      throw new Error("No content in AI response");
    }

    const parsed = JSON.parse(content);

    // Validate and sanitize response
    return {
      reassurance: sanitizeResponse(
        parsed.reassurance ||
          getStructuredFallback(babyProfile, ageInDays, timeOfDay).reassurance,
      ),
      explanation: sanitizeResponse(
        parsed.explanation ||
          getStructuredFallback(babyProfile, ageInDays, timeOfDay).explanation,
      ),
      suggestion: {
        title: parsed.suggestion?.title || "Take a quiet moment",
        description: sanitizeResponse(
          parsed.suggestion?.description ||
            "Pause and appreciate how far you've come.",
        ),
      },
    };
  } catch (error) {
    console.error("Error generating AI response:", error);
    return getStructuredFallback(babyProfile, ageInDays, timeOfDay);
  }
}

// Sanitize AI response to remove anxiety-inducing words
function sanitizeResponse(text: string): string {
  if (!text) return "";

  const anxietyWords = [
    "should",
    "must",
    "need to",
    "have to",
    "normal range",
    "average",
    "typical",
    "concerning",
    "worry",
    "worried",
    "problem",
    "issue",
    "failure",
    "failing",
    "wrong",
    "mistake",
  ];

  let sanitized = text;
  anxietyWords.forEach((word) => {
    const regex = new RegExp(`\\b${word}\\b`, "gi");
    sanitized = sanitized.replace(regex, "");
  });

  // Clean up double spaces
  sanitized = sanitized.replace(/\s+/g, " ").trim();

  return sanitized;
}

// Fallback responses when AI fails
function getStructuredFallback(
  babyProfile: BabyProfile,
  ageInDays: number,
  timeOfDay: string,
): StructuredReassurance {
  const babyName = babyProfile.name || "your baby";
  const calmingPhrase = getRandomCalmingPhrase();

  const ageWeeks = Math.floor(ageInDays / 7);
  let ageDescription = "";
  if (ageInDays < 30) {
    ageDescription = "these early weeks";
  } else if (ageInDays < 90) {
    ageDescription = "these first few months";
  } else if (ageInDays < 365) {
    ageDescription = `month ${Math.floor(ageInDays / 30)}`;
  } else {
    ageDescription = "this stage";
  }

  return {
    reassurance: `${calmingPhrase} Yes, today is okay. The fact that you're checking in shows how much you care about ${babyName}. You're doing a wonderful job, and ${babyName} is lucky to have you.`,
    explanation: `During ${ageDescription}, every day brings new experiences for both you and ${babyName}. It's completely natural to have moments of uncertainty. Your instincts are guiding you well.`,
    suggestion: {
      title:
        timeOfDay === "night" ? "Rest when you can" : "Enjoy a quiet moment",
      description:
        timeOfDay === "night"
          ? "If possible, try to rest when the baby rests. Your wellbeing matters too."
          : `Take a few minutes to just be present with ${babyName}. These moments are precious.`,
    },
  };
}
