import {
  SETTINGS_COLUMNS,
  TARGET_COLUMNS,
  toDayPlan,
  type DayPlan,
} from "@/features/day-plan/data";
import { WEEKLY_REST_DAYS, type HygieneDay } from "@/features/hygiene/checklist";
import type { Macros } from "@/features/nutrition/progress";
import { toOutfit } from "@/features/wardrobe/data";
import { EMPTY_OUTFIT, type Outfit } from "@/features/wardrobe/outfit";
import { addDays, toDateKey } from "@/lib/dates";
import { requireBrowserClient } from "@/lib/supabase/client";
import type { BuildSession } from "@/types/database";

const REVIEW_DAYS = 7;

/** One finished day, in the same shapes the daily screens use. */
export type ReviewDay = {
  plan: DayPlan;
  hygiene: HygieneDay;
  sessions: Pick<BuildSession, "project_id" | "minutes">[];
  meals: Macros[];
  outfit: Outfit;
};

export type ReviewData = { days: ReviewDay[]; projects: { id: string; name: string; status: string }[] };

/** The seven days before today. Days before the app was in use are left out. */
export async function loadReview(today: string): Promise<ReviewData> {
  const supabase = requireBrowserClient();
  const from = addDays(today, -REVIEW_DAYS);
  const to = addDays(today, -1);

  const [dayLogs, settings, targets, items, checks, projects, sessions, meals, outfits] =
    await Promise.all([
      supabase.from("day_logs").select("log_date, day_type").gte("log_date", from).lte("log_date", to),
      supabase.from("app_settings").select(`created_at, ${SETTINGS_COLUMNS}`).maybeSingle(),
      supabase
        .from("nutrition_targets")
        .select(TARGET_COLUMNS)
        .lte("effective_from", to)
        .order("effective_from", { ascending: false }),
      supabase
        .from("hygiene_items")
        .select("id, name, time_of_day, frequency, sort_order, is_active, created_at")
        .order("sort_order")
        .order("name"),
      supabase
        .from("hygiene_checks")
        .select("item_id, check_date")
        .gte("check_date", addDays(from, -WEEKLY_REST_DAYS))
        .lte("check_date", to),
      supabase.from("projects").select("id, name, status").order("created_at"),
      supabase
        .from("build_sessions")
        .select("session_date, project_id, minutes")
        .gte("session_date", from)
        .lte("session_date", to),
      supabase
        .from("meals")
        .select("eaten_on, protein_g, carbs_g")
        .gte("eaten_on", from)
        .lte("eaten_on", to),
      supabase
        .from("outfit_logs")
        .select("worn_on, top_id, bottom_id, outerwear_id, shoes_id")
        .gte("worn_on", from)
        .lte("worn_on", to),
    ]);
  if (dayLogs.error) throw dayLogs.error;
  if (settings.error) throw settings.error;
  if (targets.error) throw targets.error;
  if (items.error) throw items.error;
  if (checks.error) throw checks.error;
  if (projects.error) throw projects.error;
  if (sessions.error) throw sessions.error;
  if (meals.error) throw meals.error;
  if (outfits.error) throw outfits.error;

  const usedDates = [
    ...(settings.data ? [toDateKey(new Date(settings.data.created_at))] : []),
    ...dayLogs.data.map((row) => row.log_date),
    ...checks.data.map((row) => row.check_date),
    ...sessions.data.map((row) => row.session_date),
    ...meals.data.map((row) => row.eaten_on),
    ...outfits.data.map((row) => row.worn_on),
  ];
  const dates = Array.from({ length: REVIEW_DAYS }, (_, index) => addDays(from, index)).filter(
    (date) => usedDates.some((used) => used <= date),
  );

  const days = dates.map((date): ReviewDay => {
    const recentChecks = checks.data.filter(
      ({ check_date }) => check_date <= date && check_date >= addDays(date, -WEEKLY_REST_DAYS),
    );
    const outfit = outfits.data.find(({ worn_on }) => worn_on === date);
    return {
      plan: toDayPlan(date, {
        chosenDayType: dayLogs.data.find(({ log_date }) => log_date === date)?.day_type ?? null,
        settings: settings.data,
        targets: targets.data,
      }),
      hygiene: {
        date,
        // An item can't have been missed before it was added.
        items: items.data.filter(
          ({ id, created_at }) =>
            toDateKey(new Date(created_at)) <= date || recentChecks.some(({ item_id }) => item_id === id),
        ),
        checks: recentChecks,
      },
      sessions: sessions.data.filter(({ session_date }) => session_date === date),
      meals: meals.data.filter(({ eaten_on }) => eaten_on === date),
      outfit: outfit ? toOutfit(outfit) : EMPTY_OUTFIT,
    };
  });
  return { days, projects: projects.data };
}
