import {
  DAY_TYPES,
  DEFAULT_BUILD_MINUTES,
  DEFAULT_NUTRITION,
  DEFAULT_WEEK_PLAN,
  type NutritionTargets,
  type PerDayType,
} from "@/features/day-plan/day-types";
import { DEFAULT_PROFILE, toProfile, type Profile } from "@/features/day-plan/profile";
import { getWeekday } from "@/lib/dates";
import { getBrowserClient, requireBrowserClient } from "@/lib/supabase/client";
import type { AppSettings, DayType, NutritionTarget } from "@/types/database";

export type DayPlan = {
  date: string;
  /** Null until a day type was chosen for this date. The week plan applies until then. */
  chosenDayType: DayType | null;
  weekPlan: readonly DayType[];
  buildMinutes: PerDayType<number>;
  nutrition: PerDayType<NutritionTargets>;
  profile: Profile;
};

export function getDayType(plan: DayPlan): DayType {
  return plan.chosenDayType ?? plan.weekPlan[getWeekday(plan.date)];
}

const storageKey = (date: string) => `dailycheck:day-type:${date}`;

function loadLocalPlan(date: string): DayPlan {
  const stored = localStorage.getItem(storageKey(date));
  return {
    date,
    chosenDayType: DAY_TYPES.find((type) => type.value === stored)?.value ?? null,
    weekPlan: DEFAULT_WEEK_PLAN,
    buildMinutes: DEFAULT_BUILD_MINUTES,
    nutrition: DEFAULT_NUTRITION,
    profile: DEFAULT_PROFILE,
  };
}

export const SETTINGS_COLUMNS =
  "build_minutes_gym, build_minutes_cardio, build_minutes_rest, week_plan, display_name, city, weight_kg, wake_time, work_start, work_end, evening_start, assistant_tone";
export type SettingsRow = Omit<AppSettings, "id" | "user_id" | "created_at" | "updated_at">;

export const TARGET_COLUMNS = "day_type, effective_from, protein_g, carbs_g";
export type TargetRow = Pick<NutritionTarget, "day_type" | "effective_from" | "protein_g" | "carbs_g">;

type PlanRows = {
  chosenDayType: DayType | null;
  settings: SettingsRow | null;
  /** Newest first. Rows from after the date are ignored. */
  targets: readonly TargetRow[];
};

/** Fills every gap with the defaults. */
export function toDayPlan(date: string, { chosenDayType, settings, targets }: PlanRows): DayPlan {
  const targetFor = (dayType: DayType): NutritionTargets =>
    targets.find((target) => target.day_type === dayType && target.effective_from <= date) ??
    DEFAULT_NUTRITION[dayType];

  return {
    date,
    chosenDayType,
    weekPlan: settings?.week_plan ?? DEFAULT_WEEK_PLAN,
    buildMinutes: settings
      ? {
          gym: settings.build_minutes_gym,
          cardio: settings.build_minutes_cardio,
          rest: settings.build_minutes_rest,
        }
      : DEFAULT_BUILD_MINUTES,
    nutrition: {
      gym: targetFor("gym"),
      cardio: targetFor("cardio"),
      rest: targetFor("rest"),
    },
    profile: settings ? toProfile(settings) : DEFAULT_PROFILE,
  };
}

/** Reads from Supabase. In local mode: the day type from localStorage, defaults for the rest. */
export async function loadDayPlan(date: string): Promise<DayPlan> {
  const supabase = getBrowserClient();
  if (!supabase) return loadLocalPlan(date);

  const [dayLog, settings, targets] = await Promise.all([
    supabase.from("day_logs").select("day_type").eq("log_date", date).maybeSingle(),
    supabase.from("app_settings").select(SETTINGS_COLUMNS).maybeSingle(),
    supabase
      .from("nutrition_targets")
      .select(TARGET_COLUMNS)
      .lte("effective_from", date)
      .order("effective_from", { ascending: false }),
  ]);
  if (dayLog.error) throw dayLog.error;
  if (settings.error) throw settings.error;
  if (targets.error) throw targets.error;

  return toDayPlan(date, {
    chosenDayType: dayLog.data?.day_type ?? null,
    settings: settings.data,
    targets: targets.data,
  });
}

// user_id is filled in by the column default, auth.uid().

export async function saveDayType(date: string, dayType: DayType): Promise<void> {
  const supabase = getBrowserClient();
  if (!supabase) {
    localStorage.setItem(storageKey(date), dayType);
    return;
  }
  const { error } = await supabase
    .from("day_logs")
    .upsert({ log_date: date, day_type: dayType }, { onConflict: "user_id,log_date" });
  if (error) throw error;
}

export async function saveWeekPlan(weekPlan: DayType[]): Promise<void> {
  const { error } = await requireBrowserClient()
    .from("app_settings")
    .upsert({ week_plan: weekPlan }, { onConflict: "user_id" });
  if (error) throw error;
}

export async function saveProfile(change: Partial<Profile>): Promise<void> {
  const { error } = await requireBrowserClient()
    .from("app_settings")
    .upsert(change, { onConflict: "user_id" });
  if (error) throw error;
}

export async function saveBuildMinutes(minutes: PerDayType<number>): Promise<void> {
  const { error } = await requireBrowserClient().from("app_settings").upsert(
    {
      build_minutes_gym: minutes.gym,
      build_minutes_cardio: minutes.cardio,
      build_minutes_rest: minutes.rest,
    },
    { onConflict: "user_id" },
  );
  if (error) throw error;
}

/** Applies from `date` on. Earlier days keep the targets they had. */
export async function saveNutrition(
  date: string,
  nutrition: PerDayType<NutritionTargets>,
): Promise<void> {
  const rows = DAY_TYPES.map(({ value }) => ({
    day_type: value,
    effective_from: date,
    ...nutrition[value],
  }));
  const { error } = await requireBrowserClient()
    .from("nutrition_targets")
    .upsert(rows, { onConflict: "user_id,day_type,effective_from" });
  if (error) throw error;
}
