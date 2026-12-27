import { getDayType, type DayPlan } from "@/features/day-plan/data";
import type { FuelDay } from "@/features/nutrition/data";
import { describeMacros, getFuelProgress } from "@/features/nutrition/progress";
import { getMissingDataLabel, type Remote } from "@/lib/use-remote-data";
import type { ModuleSummary } from "@/types/module-summary";

export function getFuelSummary(remote: Remote<FuelDay>, plan: Remote<DayPlan>): ModuleSummary {
  const base = { id: "fuel", title: "Protein & Carbs", href: "/fuel" } as const;
  const empty = { ...base, value: null, bars: [], progress: null };
  if (!remote.data || !plan.data) {
    const missing = remote.data ? plan : remote;
    return { ...empty, headline: "Grams against target", detail: getMissingDataLabel(missing) };
  }

  const { meals } = remote.data;
  const targets = plan.data.nutrition[getDayType(plan.data)];
  const { eaten, gap, protein, carbs, progress } = getFuelProgress(meals, targets);
  const missing = describeMacros(gap);
  return {
    ...base,
    headline: missing ? `${missing} left` : "Targets hit",
    value: `${eaten.protein_g} g`,
    detail: `of ${targets.protein_g} g protein`,
    bars: [
      { label: "Protein progress", value: protein, tone: "protein" },
      { label: "Carbs progress", value: carbs, tone: "carbs" },
    ],
    progress,
  };
}
