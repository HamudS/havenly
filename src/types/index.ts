import { z } from "zod";

// Core data types for Havenly MVP

// Zod schemas for validation
export const FeedingTypeSchema = z.enum(["breast", "bottle", "mixed"]);
export const EventTypeSchema = z.enum(["feed", "nap_start", "nap_end", "cry"]);
export const MomentCategorySchema = z.enum([
  "feed",
  "sleep",
  "cry",
  "uncertain",
]);
export const UserRoleSchema = z.enum(["parent", "caregiver"]);
export const TimeOfDaySchema = z.enum([
  "morning",
  "afternoon",
  "evening",
  "night",
]);
export const PatternFrequencySchema = z.enum([
  "frequent",
  "moderate",
  "infrequent",
]);
export const PatternDurationSchema = z.enum(["short", "moderate", "long"]);
export const PatternTypeSchema = z.enum(["clustered", "scattered", "minimal"]);
export const TrendTypeSchema = z.enum(["stable", "improving", "variable"]);

// Enum type exports
export type FeedingType = z.infer<typeof FeedingTypeSchema>;
export type EventType = z.infer<typeof EventTypeSchema>;
export type MomentCategory = z.infer<typeof MomentCategorySchema>;
export type UserRole = z.infer<typeof UserRoleSchema>;
export type TimeOfDay = z.infer<typeof TimeOfDaySchema>;

// User schema and interface
export const UserSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  createdAt: z.date(),
  lastSignIn: z.date().optional(),
});

export type User = z.infer<typeof UserSchema>;

// Baby profile schema and interface
export const BabyProfileSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).max(50).optional(),
  birthDate: z.date().max(new Date(), "Birth date cannot be in the future"),
  feedingType: FeedingTypeSchema.optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type BabyProfile = z.infer<typeof BabyProfileSchema>;

// Baby access schema and interface
export const BabyAccessSchema = z.object({
  id: z.string().uuid(),
  babyId: z.string().uuid(),
  userId: z.string().uuid(),
  role: UserRoleSchema.default("parent"),
  createdAt: z.date(),
});

export type BabyAccess = z.infer<typeof BabyAccessSchema>;

// Event log schema and interface
export const EventLogSchema = z.object({
  id: z.string().uuid(),
  babyId: z.string().uuid(),
  userId: z.string().uuid(),
  type: EventTypeSchema,
  timestamp: z.date(),
  duration: z.number().int().positive().optional(), // for completed naps in minutes
  metadata: z.record(z.string(), z.any()).default({}),
});

export type EventLog = z.infer<typeof EventLogSchema>;

// Preset sentence schema and interface
export const PresetSentenceSchema = z.object({
  id: z.string().min(1),
  category: MomentCategorySchema,
  text: z.string().min(10).max(200),
  displayOrder: z.number().int().positive(),
});

export type PresetSentence = z.infer<typeof PresetSentenceSchema>;

// Moment log schema and interface
export const MomentLogSchema = z.object({
  id: z.string().uuid(),
  babyId: z.string().uuid(),
  userId: z.string().uuid(),
  category: MomentCategorySchema,
  presetId: z.string().optional(),
  textSnapshot: z.string().min(1).max(500),
  timestamp: z.date(),
  createdAt: z.date(),
});

export type MomentLog = z.infer<typeof MomentLogSchema>;

// Pattern summary schema and interface
export const PatternSummarySchema = z.object({
  feedingFrequency: PatternFrequencySchema,
  napDuration: PatternDurationSchema,
  cryingPattern: PatternTypeSchema,
  overallTrend: TrendTypeSchema,
});

export type PatternSummary = z.infer<typeof PatternSummarySchema>;

// Reassurance response schema and interface
export const ReassuranceResponseSchema = z.object({
  id: z.string().uuid(),
  content: z.string().min(1),
  timestamp: z.date(),
  context: z.object({
    babyAge: z.number().int().nonnegative(), // in days
    recentEvents: z.array(EventLogSchema),
    patterns: PatternSummarySchema,
    timeOfDay: TimeOfDaySchema,
  }),
});

export type ReassuranceResponse = z.infer<typeof ReassuranceResponseSchema>;

// Reassurance metadata schema and interface
export const ReassuranceMetadataSchema = z.object({
  id: z.string().uuid(),
  babyId: z.string().uuid(),
  userId: z.string().uuid(),
  inputHash: z.string().min(1),
  createdAt: z.date(),
});

export type ReassuranceMetadata = z.infer<typeof ReassuranceMetadataSchema>;

// Saved reassurance schema and interface
export const SavedReassuranceSchema = z.object({
  id: z.string().uuid(),
  babyId: z.string().uuid(),
  userId: z.string().uuid(),
  reassurance: z.string(),
  explanation: z.string().optional(),
  suggestionTitle: z.string().optional(),
  suggestionDescription: z.string().optional(),
  babyAgeWeeks: z.number().int().nonnegative(),
  feedingType: z.string().optional(),
  feedsLast24h: z.number().int().nonnegative(),
  napsLast24h: z.number().int().nonnegative(),
  criesLast24h: z.number().int().nonnegative(),
  createdAt: z.date(),
});

export type SavedReassurance = z.infer<typeof SavedReassuranceSchema>;

export type SavedReassuranceInput = Omit<SavedReassurance, "id" | "createdAt">;

// UI State types
export const NapStateSchema = z.object({
  isActive: z.boolean(),
  startTime: z.date().optional(),
  napId: z.string().uuid().optional(),
});

export type NapState = z.infer<typeof NapStateSchema>;

export const AppStateSchema = z.object({
  user: UserSchema.nullable(),
  currentBaby: BabyProfileSchema.nullable(),
  napState: NapStateSchema,
  isLoading: z.boolean(),
});

export type AppState = z.infer<typeof AppStateSchema>;

// Input schemas for API endpoints (without generated fields)
export const BabyProfileInputSchema = z.object({
  name: z.string().min(1).max(50).optional(),
  birthDate: z.preprocess(
    (val) => {
      if (!val || val === "") return undefined;
      return typeof val === "string" ? new Date(val) : val;
    },
    z
      .date()
      .refine((date) => date <= new Date(), {
        message: "Birth date cannot be in the future",
      }),
  ),
  feedingType: FeedingTypeSchema.optional(),
});

export type BabyProfileInput = z.infer<typeof BabyProfileInputSchema>;

export const EventLogInputSchema = EventLogSchema.omit({
  id: true,
  timestamp: true,
}).extend({
  timestamp: z.date().optional(), // Allow custom timestamp for testing
});

export type EventLogInput = z.infer<typeof EventLogInputSchema>;

export const MomentLogInputSchema = z.object({
  babyId: z.string().uuid(),
  userId: z.string().uuid(),
  category: MomentCategorySchema,
  presetId: z.string().optional(),
  textSnapshot: z.string().min(1).max(500),
  timestamp: z.preprocess((val) => {
    if (!val) return undefined;
    return typeof val === "string" ? new Date(val) : val;
  }, z.date().optional()),
});

export type MomentLogInput = z.infer<typeof MomentLogInputSchema>;

export const UserInputSchema = UserSchema.omit({
  id: true,
  createdAt: true,
  lastSignIn: true,
});

export type UserInput = z.infer<typeof UserInputSchema>;
