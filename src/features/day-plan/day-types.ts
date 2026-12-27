import type { DayType } from "@/types/database";

export const DAY_TYPES: readonly { value: DayType; label: string }[] = [
  { value: "gym", label: "Gym" },
  { value: "cardio", label: "Cardio" },
  { value: "rest", label: "Rest & Build" },
];

/** One word each, for the selector on Today. */
export const SHORT_DAY_TYPES: typeof DAY_TYPES = [
  { value: "gym", label: "Gym" },
  { value: "cardio", label: "Cardio" },
  { value: "rest", label: "Rest" },
];

export type PerDayType<T> = Record<DayType, T>;
export type NutritionTargets = { protein_g: number; carbs_g: number };

/* Used until something is saved. Keep in step with supabase/schema.sql. */

export const DEFAULT_BUILD_MINUTES: PerDayType<number> = { gym: 30, cardio: 30, rest: 90 };

export const DEFAULT_NUTRITION: PerDayType<NutritionTargets> = {
  gym: { protein_g: 120, carbs_g: 260 },
  cardio: { protein_g: 120, carbs_g: 240 },
  rest: { protein_g: 120, carbs_g: 200 },
};

/** Sunday first, like getDay(). */
export const DEFAULT_WEEK_PLAN: readonly DayType[] = ["rest", "gym", "cardio", "rest", "gym", "cardio", "rest"];
