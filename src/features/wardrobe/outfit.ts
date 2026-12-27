import type { Occasion, WardrobeCategory, WardrobeItem, Weather } from "@/types/database";

export type Clothing = Pick<
  WardrobeItem,
  "id" | "name" | "category" | "color_name" | "color_hex" | "weather" | "occasion" | "clean"
>;

/** Item id per slot. */
export type Outfit = Record<WardrobeCategory, string | null>;

export const EMPTY_OUTFIT: Outfit = { top: null, bottom: null, outerwear: null, shoes: null };

/** Outerwear is optional: not every day needs a jacket. */
export const REQUIRED_SLOTS = ["top", "bottom", "shoes"] as const;

/** 0 to 1: how many of the required slots are filled. */
export function getOutfitProgress(outfit: Outfit): number {
  return REQUIRED_SLOTS.filter((slot) => outfit[slot] !== null).length / REQUIRED_SLOTS.length;
}

const SLOTS = [...REQUIRED_SLOTS, "outerwear"] as const;

export type Conditions = { weather: Weather; occasion: Occasion | "any" };

/** "All weather" matches everything, both as a filter and on an item. */
export function matchesConditions(item: Clothing, { weather, occasion }: Conditions): boolean {
  const fitsWeather = weather === "all" || item.weather === "all" || item.weather === weather;
  return fitsWeather && (occasion === "any" || item.occasion === occasion);
}

function isSameOutfit(a: Outfit, b: Outfit): boolean {
  return SLOTS.every((slot) => a[slot] === b[slot]);
}

export type ShuffleResult =
  | { outfit: Outfit }
  | { missing: WardrobeCategory[] }
  /** The only possible outfit is yesterday's. */
  | { onlyYesterday: true };

type ShuffleInput = {
  items: readonly Clothing[];
  conditions: Conditions;
  yesterday: Outfit;
  /** The outfit on screen. Avoided when there is an alternative. */
  current: Outfit;
};

/** Random outfit from clean, matching items that is never exactly yesterday's. */
export function shuffleOutfit({ items, conditions, yesterday, current }: ShuffleInput): ShuffleResult {
  const available = items.filter((item) => item.clean && matchesConditions(item, conditions));
  const idsFor = (slot: WardrobeCategory) =>
    available.filter((item) => item.category === slot).map((item) => item.id);

  const candidates: Record<WardrobeCategory, string[]> = {
    top: idsFor("top"),
    bottom: idsFor("bottom"),
    shoes: idsFor("shoes"),
    outerwear: conditions.weather === "warm" ? [] : idsFor("outerwear"),
  };
  const missing = REQUIRED_SLOTS.filter((slot) => candidates[slot].length === 0);
  if (missing.length > 0) return { missing };

  const pick = (slot: WardrobeCategory) =>
    candidates[slot][Math.floor(Math.random() * candidates[slot].length)] ?? null;

  for (let attempt = 0; attempt < 30; attempt++) {
    const outfit = {
      top: pick("top"),
      bottom: pick("bottom"),
      outerwear: pick("outerwear"),
      shoes: pick("shoes"),
    };
    if (!isSameOutfit(outfit, yesterday) && !isSameOutfit(outfit, current)) return { outfit };
  }

  // Very few combinations left: change one piece of yesterday's outfit, if any can be changed.
  const fallback: Outfit = {
    top: pick("top"),
    bottom: pick("bottom"),
    outerwear: pick("outerwear"),
    shoes: pick("shoes"),
  };
  if (!isSameOutfit(fallback, yesterday)) return { outfit: fallback };
  for (const slot of SLOTS) {
    const other = candidates[slot].find((id) => id !== yesterday[slot]);
    if (other) return { outfit: { ...fallback, [slot]: other } };
  }
  return { onlyYesterday: true };
}
