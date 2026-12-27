import type { HygieneCheck, HygieneItem } from "@/types/database";

export type ManagedItem = Pick<
  HygieneItem,
  "id" | "name" | "time_of_day" | "frequency" | "sort_order" | "is_active"
>;
export type RecentCheck = Pick<HygieneCheck, "item_id" | "check_date">;
export type ChecklistEntry = ManagedItem & { isDone: boolean };

/** `items` includes archived ones. `checks` covers `date` and the WEEKLY_REST_DAYS days before it. */
export type HygieneDay = { date: string; items: ManagedItem[]; checks: RecentCheck[] };

/** A weekly item stays hidden for this many days after it was checked, then is due again. */
export const WEEKLY_REST_DAYS = 6;

/** The items due on the day, in order. */
export function getChecklist({ date, items, checks }: HygieneDay): ChecklistEntry[] {
  const doneOnDate = new Set<string>();
  const doneRecently = new Set<string>();
  for (const check of checks) {
    (check.check_date === date ? doneOnDate : doneRecently).add(check.item_id);
  }

  return items
    .filter((item) => item.is_active)
    .filter((item) => item.frequency === "daily" || doneOnDate.has(item.id) || !doneRecently.has(item.id))
    .map((item) => ({ ...item, isDone: doneOnDate.has(item.id) }));
}

export function countDone(entries: readonly ChecklistEntry[]): number {
  return entries.filter((entry) => entry.isDone).length;
}

/** The day with one item checked or unchecked. */
export function withCheck(day: HygieneDay, itemId: string, isDone: boolean): HygieneDay {
  const others = day.checks.filter(
    (check) => check.item_id !== itemId || check.check_date !== day.date,
  );
  return {
    ...day,
    checks: isDone ? [...others, { item_id: itemId, check_date: day.date }] : others,
  };
}
