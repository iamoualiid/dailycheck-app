import type { Option } from "@/components/fields";
import type { Occasion, WardrobeCategory, Weather } from "@/types/database";

/** Also the order of the outfit slots. */
export const CATEGORIES: readonly Option<WardrobeCategory>[] = [
  { value: "top", label: "Top" },
  { value: "bottom", label: "Bottom" },
  { value: "outerwear", label: "Outerwear" },
  { value: "shoes", label: "Shoes" },
];

export const WEATHERS: readonly Option<Weather>[] = [
  { value: "all", label: "All weather" },
  { value: "warm", label: "Warm" },
  { value: "mild", label: "Mild" },
  { value: "cold", label: "Cold" },
];

export const OCCASIONS: readonly Option<Occasion>[] = [
  { value: "casual", label: "Casual" },
  { value: "smart", label: "Smart" },
  { value: "sport", label: "Sport" },
  { value: "date", label: "Date" },
];

export type Color = { name: string; hex: string };

export const COLORS: readonly Color[] = [
  { name: "White", hex: "#F4F4F2" },
  { name: "Grey", hex: "#9A9DA3" },
  { name: "Charcoal", hex: "#3E4147" },
  { name: "Black", hex: "#17181A" },
  { name: "Navy", hex: "#1F2A44" },
  { name: "Indigo", hex: "#2B3550" },
  { name: "Blue", hex: "#2F6DB5" },
  { name: "Light blue", hex: "#A9C4DE" },
  { name: "Green", hex: "#2F7D4F" },
  { name: "Olive", hex: "#5C6142" },
  { name: "Beige", hex: "#CDB892" },
  { name: "Brown", hex: "#6B4429" },
  { name: "Burgundy", hex: "#6E2033" },
  { name: "Red", hex: "#C0322B" },
  { name: "Orange", hex: "#D9772B" },
  { name: "Yellow", hex: "#E3BE3F" },
  { name: "Pink", hex: "#DDA3B2" },
  { name: "Purple", hex: "#6A4C93" },
];

export function getLabel<T extends string>(options: readonly Option<T>[], value: T): string {
  return options.find((option) => option.value === value)?.label ?? value;
}
