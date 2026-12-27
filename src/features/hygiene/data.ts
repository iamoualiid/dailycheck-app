import { WEEKLY_REST_DAYS, type HygieneDay, type ManagedItem } from "@/features/hygiene/checklist";
import { addDays } from "@/lib/dates";
import { requireBrowserClient } from "@/lib/supabase/client";

export async function loadHygieneDay(date: string): Promise<HygieneDay> {
  const supabase = requireBrowserClient();
  const [items, checks] = await Promise.all([
    supabase
      .from("hygiene_items")
      .select("id, name, time_of_day, frequency, sort_order, is_active")
      .order("sort_order")
      .order("name"),
    supabase
      .from("hygiene_checks")
      .select("item_id, check_date")
      .gte("check_date", addDays(date, -WEEKLY_REST_DAYS))
      .lte("check_date", date),
  ]);
  if (items.error) throw items.error;
  if (checks.error) throw checks.error;
  return { date, items: items.data, checks: checks.data };
}

export async function saveCheck(itemId: string, date: string, isDone: boolean): Promise<void> {
  const checks = requireBrowserClient().from("hygiene_checks");
  const { error } = isDone
    ? // Already checked on another device is fine.
      await checks.upsert(
        { item_id: itemId, check_date: date },
        { onConflict: "item_id,check_date", ignoreDuplicates: true },
      )
    : await checks.delete().eq("item_id", itemId).eq("check_date", date);
  if (error) throw error;
}

/** Creates or updates. */
export async function saveItem(item: ManagedItem): Promise<void> {
  const { error } = await requireBrowserClient().from("hygiene_items").upsert(item);
  if (error) throw error;
}

/** Also deletes every past check of the item. Archiving (`is_active: false`) keeps them. */
export async function deleteItem(id: string): Promise<void> {
  const { error } = await requireBrowserClient().from("hygiene_items").delete().eq("id", id);
  if (error) throw error;
}
