"use client";

import { withCheck, type ManagedItem } from "@/features/hygiene/checklist";
import { deleteItem, loadHygieneDay, saveCheck, saveItem } from "@/features/hygiene/data";
import { removeById, upsertById } from "@/lib/collections";
import { useRemoteData } from "@/lib/use-remote-data";

export function useHygiene(date: string | null) {
  const { save, ...remote } = useRemoteData(date, loadHygieneDay);

  return {
    ...remote,
    async setDone(itemId: string, isDone: boolean) {
      if (!date) return false;
      return save(() => saveCheck(itemId, date, isDone), {
        update: (day) => withCheck(day, itemId, isDone),
      });
    },
    saveItem: (item: ManagedItem, { canRetry = false } = {}) =>
      save(() => saveItem(item), {
        update: (day) => ({ ...day, items: upsertById(day.items, item) }),
        canRetry,
      }),
    deleteItem: (id: string) =>
      save(() => deleteItem(id), {
        update: (day) => ({ ...day, items: removeById(day.items, id) }),
      }),
  };
}
