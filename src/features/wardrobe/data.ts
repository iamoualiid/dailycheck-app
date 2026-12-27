import { EMPTY_OUTFIT, type Clothing, type Outfit } from "@/features/wardrobe/outfit";
import { addDays } from "@/lib/dates";
import { requireBrowserClient } from "@/lib/supabase/client";
import type { OutfitLog } from "@/types/database";

export type WardrobeDay = { items: Clothing[]; outfit: Outfit; previousOutfit: Outfit };

type OutfitColumns = Pick<OutfitLog, "top_id" | "bottom_id" | "outerwear_id" | "shoes_id">;

export const toOutfit = (row: OutfitColumns): Outfit => ({
  top: row.top_id,
  bottom: row.bottom_id,
  outerwear: row.outerwear_id,
  shoes: row.shoes_id,
});

export async function loadWardrobeDay(date: string): Promise<WardrobeDay> {
  const supabase = requireBrowserClient();
  const previousDate = addDays(date, -1);
  const [items, outfits] = await Promise.all([
    supabase
      .from("wardrobe_items")
      .select("id, name, category, color_name, color_hex, weather, occasion, clean")
      .eq("is_active", true)
      .order("created_at")
      .order("name"),
    supabase
      .from("outfit_logs")
      .select("worn_on, top_id, bottom_id, outerwear_id, shoes_id")
      .gte("worn_on", previousDate)
      .lte("worn_on", date),
  ]);
  if (items.error) throw items.error;
  if (outfits.error) throw outfits.error;

  const outfitOn = (day: string) => {
    const row = outfits.data.find(({ worn_on }) => worn_on === day);
    return row ? toOutfit(row) : EMPTY_OUTFIT;
  };
  return { items: items.data, outfit: outfitOn(date), previousOutfit: outfitOn(previousDate) };
}

/** Creates or updates. */
export async function saveClothing(item: Clothing): Promise<void> {
  const { error } = await requireBrowserClient().from("wardrobe_items").upsert(item);
  if (error) throw error;
}

export async function saveClean(id: string, clean: boolean): Promise<void> {
  const { error } = await requireBrowserClient()
    .from("wardrobe_items")
    .update({ clean })
    .eq("id", id);
  if (error) throw error;
}

/** Past outfits keep their other pieces. */
export async function deleteClothing(id: string): Promise<void> {
  const { error } = await requireBrowserClient().from("wardrobe_items").delete().eq("id", id);
  if (error) throw error;
}

export async function saveOutfit(date: string, outfit: Outfit): Promise<void> {
  const { error } = await requireBrowserClient().from("outfit_logs").upsert(
    {
      worn_on: date,
      top_id: outfit.top,
      bottom_id: outfit.bottom,
      outerwear_id: outfit.outerwear,
      shoes_id: outfit.shoes,
    },
    { onConflict: "user_id,worn_on" },
  );
  if (error) throw error;
}
