import { getGaps, type DayState } from "@/features/assistant/day-state";
import { MAX_CONTEXT_LENGTH } from "@/features/assistant/protocol";
import { DAY_TYPES } from "@/features/day-plan/day-types";
import { DEFAULT_PROFILE } from "@/features/day-plan/profile";
import { describeMacros } from "@/features/nutrition/progress";
import { CATEGORIES, getLabel } from "@/features/wardrobe/options";
import { daysBetween, toDateKey } from "@/lib/dates";

const MAX_MEALS = 10;
const MAX_CLOTHES_PER_CATEGORY = 8;

const timeFormat = new Intl.DateTimeFormat("en-GB", {
  weekday: "long",
  hour: "2-digit",
  minute: "2-digit",
});

function describeLastSession(lastDate: string | null, today: string): string {
  if (!lastDate) return "no session logged yet";
  const days = daysBetween(lastDate, today);
  return days === 0 ? "last session today" : `${days} day${days === 1 ? "" : "s"} since the last session`;
}

/**
 * Today's state as short text for the model. Leaves out the name and weight: the model doesn't
 * need them, and Google may use free-tier prompts to improve its products.
 */
export function buildSnapshot(state: DayState): string {
  const { now, plan, build, fuel, wardrobe } = state;
  const gaps = getGaps(state);
  const profile = plan?.profile ?? DEFAULT_PROFILE;
  const lines = [
    `Now: ${timeFormat.format(now)}, ${profile.city}`,
    `Day type: ${gaps.dayType ? getLabel(DAY_TYPES, gaps.dayType) : "unknown"}`,
    `Schedule: up at ${profile.wake_time}, work ${profile.work_start} to ${profile.work_end} on weekdays, evening from ${profile.evening_start}`,
  ];

  if (gaps.openHygiene) {
    const names = gaps.openHygiene.map(({ name, time_of_day }) => `${name} [${time_of_day}]`);
    lines.push(`Open hygiene: ${names.join("; ") || "none, all done"}`);
  }

  if (build && gaps.build) {
    const { minutes, target } = gaps.build;
    const next = gaps.project?.next_action ? `, next action: ${gaps.project.next_action}` : "";
    const lastDate = build.sessions.length > 0 ? toDateKey(now) : build.previousSessionDate;
    lines.push(
      `Current project: ${gaps.project?.name ?? "none active"}${next}`,
      `Build: ${minutes} of ${target} min today, ${describeLastSession(lastDate, toDateKey(now))}`,
    );
  }

  if (fuel && gaps.food) {
    const meals = fuel.templates
      .slice(0, MAX_MEALS)
      .map(
        ({ name, protein_g, carbs_g, prep_minutes }) =>
          `${name} (${protein_g} g protein, ${carbs_g} g carbs, ${prep_minutes} min)`,
      );
    lines.push(
      `Food still missing: ${describeMacros(gaps.food.gap) ?? "nothing, targets hit"}`,
      `Saved quick meals: ${meals.join("; ") || "none"}`,
    );
  }

  if (wardrobe) {
    const { items, outfit } = wardrobe;
    const worn = CATEGORIES.flatMap(
      ({ value }) => items.find(({ id }) => id === outfit[value])?.name ?? [],
    );
    const clean = CATEGORIES.map(({ value, label }) => {
      const names = items
        .filter((item) => item.clean && item.category === value)
        .slice(0, MAX_CLOTHES_PER_CATEGORY)
        .map(({ name, weather, occasion }) => `${name} [${weather}, ${occasion}]`);
      return `${label}: ${names.join(", ") || "none"}`;
    });
    lines.push(
      `Outfit today: ${worn.join(", ") || "not picked"}`,
      `Clean clothes: ${clean.join("; ")}`,
    );
  }

  return lines
    .map((line) => line.replace(/\s+/g, " "))
    .join("\n")
    .slice(0, MAX_CONTEXT_LENGTH);
}
