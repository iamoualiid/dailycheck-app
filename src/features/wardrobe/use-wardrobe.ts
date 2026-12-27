"use client";

import {
  deleteClothing,
  loadWardrobeDay,
  saveClean,
  saveClothing,
  saveOutfit,
} from "@/features/wardrobe/data";
import type { Clothing, Outfit } from "@/features/wardrobe/outfit";
import { removeById, upsertById } from "@/lib/collections";
import { useRemoteData } from "@/lib/use-remote-data";

/** Empties the slots that hold the item. */
function withoutItem(outfit: Outfit, id: string): Outfit {
  const keep = (slotId: string | null) => (slotId === id ? null : slotId);
  return {
    top: keep(outfit.top),
    bottom: keep(outfit.bottom),
    outerwear: keep(outfit.outerwear),
    shoes: keep(outfit.shoes),
  };
}

export function useWardrobe(date: string | null) {
  const { save, ...remote } = useRemoteData(date, loadWardrobeDay);

  return {
    ...remote,
    wear(outfit: Outfit) {
      if (!date) return;
      void save(() => saveOutfit(date, outfit), { update: (day) => ({ ...day, outfit }) });
    },
    setClean(id: string, clean: boolean) {
      void save(() => saveClean(id, clean), {
        update: (day) => ({
          ...day,
          items: day.items.map((item) => (item.id === id ? { ...item, clean } : item)),
        }),
      });
    },
    saveItem: (item: Clothing) =>
      save(() => saveClothing(item), {
        update: (day) => ({ ...day, items: upsertById(day.items, item) }),
        canRetry: false,
      }),
    deleteItem: (id: string) =>
      save(() => deleteClothing(id), {
        update: (day) => ({
          items: removeById(day.items, id),
          outfit: withoutItem(day.outfit, id),
          previousOutfit: withoutItem(day.previousOutfit, id),
        }),
      }),
  };
}
