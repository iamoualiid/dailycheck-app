import type { Route } from "next";
import type { Tone } from "@/components/tones";

/** What each feature hands to the dashboard. */
export type ModuleSummary = {
  id: "hygiene" | "build" | "fuel" | "wardrobe";
  title: string;
  href: Route;
  headline: string;
  /** The number to show large, or null when there is nothing to measure. */
  value: string | null;
  /** What the number is measured against. Without a number, why there is none. */
  detail: string;
  bars: { label: string; value: number; tone: Tone }[];
  /** 0 to 1, or null when there is nothing to measure. */
  progress: number | null;
};
