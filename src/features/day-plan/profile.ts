import type { AppSettings } from "@/types/database";

export type Profile = Pick<
  AppSettings,
  | "display_name"
  | "city"
  | "weight_kg"
  | "wake_time"
  | "work_start"
  | "work_end"
  | "evening_start"
  | "assistant_tone"
>;

/* Used until something is saved. Keep in step with supabase/schema.sql. */
export const DEFAULT_PROFILE: Profile = {
  display_name: "",
  city: "London",
  weight_kg: 70,
  wake_time: "07:00",
  work_start: "09:00",
  work_end: "17:00",
  evening_start: "19:00",
  assistant_tone: "direct",
};

/** Postgres returns times as HH:MM:SS. The app uses HH:MM everywhere. */
export function toProfile(row: Profile): Profile {
  const toMinutePrecision = (time: string) => time.slice(0, 5);
  return {
    display_name: row.display_name,
    city: row.city,
    weight_kg: row.weight_kg,
    wake_time: toMinutePrecision(row.wake_time),
    work_start: toMinutePrecision(row.work_start),
    work_end: toMinutePrecision(row.work_end),
    evening_start: toMinutePrecision(row.evening_start),
    assistant_tone: row.assistant_tone,
  };
}
