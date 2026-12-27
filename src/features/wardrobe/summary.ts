import type { WardrobeDay } from "@/features/wardrobe/data";
import { REQUIRED_SLOTS } from "@/features/wardrobe/outfit";
import { CATEGORIES } from "@/features/wardrobe/options";
import { getMissingDataLabel, type Remote } from "@/lib/use-remote-data";
import type { ModuleSummary } from "@/types/module-summary";

export function getWardrobeSummary(remote: Remote<WardrobeDay>): ModuleSummary {
  const base = { id: "wardrobe", title: "Outfit", href: "/wardrobe" } as const;
  const empty = { ...base, value: null, bars: [], progress: null };
  if (!remote.data) {
    return { ...empty, headline: "What you're wearing", detail: getMissingDataLabel(remote) };
  }

  const { items, outfit } = remote.data;
  const names = CATEGORIES.flatMap(
    ({ value }) => items.find((item) => item.id === outfit[value])?.name ?? [],
  );
  const pinned = REQUIRED_SLOTS.filter((slot) => outfit[slot] !== null).length;
  return {
    ...base,
    headline: names.length > 0 ? names.join(", ") : "Not picked yet",
    value: String(pinned),
    detail: `of ${REQUIRED_SLOTS.length} pinned`,
    bars: [{ label: "Outfit progress", value: pinned / REQUIRED_SLOTS.length, tone: "wardrobe" }],
    progress: pinned / REQUIRED_SLOTS.length,
  };
}
