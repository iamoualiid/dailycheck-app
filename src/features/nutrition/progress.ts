import type { NutritionTargets } from "@/features/day-plan/day-types";
import { getRatio } from "@/lib/collections";

export type Macros = NutritionTargets;

function sumMacros(meals: readonly Macros[]): Macros {
  return meals.reduce<Macros>(
    (sum, meal) => ({
      protein_g: sum.protein_g + meal.protein_g,
      carbs_g: sum.carbs_g + meal.carbs_g,
    }),
    { protein_g: 0, carbs_g: 0 },
  );
}

export function getFuelProgress(meals: readonly Macros[], targets: Macros) {
  const eaten = sumMacros(meals);
  const protein = getRatio(eaten.protein_g, targets.protein_g);
  const carbs = getRatio(eaten.carbs_g, targets.carbs_g);
  return {
    eaten,
    protein,
    carbs,
    /** What is still missing. Never negative. */
    gap: {
      protein_g: Math.max(0, targets.protein_g - eaten.protein_g),
      carbs_g: Math.max(0, targets.carbs_g - eaten.carbs_g),
    },
    progress: (protein + carbs) / 2,
  };
}

/** "45 g protein and 120 g carbs", or null when nothing is missing. */
export function describeMacros({ protein_g, carbs_g }: Macros): string | null {
  const parts = [
    protein_g > 0 ? `${protein_g} g protein` : null,
    carbs_g > 0 ? `${carbs_g} g carbs` : null,
  ].filter((part) => part !== null);
  return parts.length > 0 ? parts.join(" and ") : null;
}

/** Quick meals only, unless nothing quick is saved. */
const QUICK_PREP_MINUTES = 15;
/** Eating too much counts half as badly as missing the target. */
const OVERSHOOT_WEIGHT = 0.5;
/** A second meal has to close at least this much more of the gap to be worth suggesting. */
const EXTRA_MEAL_COST = 0.05;

/** The one or two templates that leave the smallest gap. Empty when none of them helps. */
export function suggestMeals<T extends Macros & { prep_minutes: number }>(
  templates: readonly T[],
  gap: Macros,
  targets: Macros,
): T[] {
  const quick = templates.filter(({ prep_minutes }) => prep_minutes <= QUICK_PREP_MINUTES);
  const candidates = quick.length > 0 ? quick : templates;

  const missBy = (missing: number, eaten: number, target: number) => {
    const difference = (missing - eaten) / Math.max(1, target);
    return difference >= 0 ? difference : -difference * OVERSHOOT_WEIGHT;
  };
  const getCost = (meals: readonly T[]) => {
    const eaten = sumMacros(meals);
    return (
      missBy(gap.protein_g, eaten.protein_g, targets.protein_g) +
      missBy(gap.carbs_g, eaten.carbs_g, targets.carbs_g) +
      meals.length * EXTRA_MEAL_COST
    );
  };

  let best: T[] = [];
  let bestCost = getCost(best);
  const consider = (meals: T[]) => {
    const cost = getCost(meals);
    if (cost < bestCost) {
      best = meals;
      bestCost = cost;
    }
  };
  candidates.forEach((first, index) => {
    consider([first]);
    candidates.slice(index + 1).forEach((second) => consider([first, second]));
  });
  return best;
}

export function getPrepLabel(minutes: number): string {
  if (minutes < 5) return "<5 min";
  if (minutes < 15) return "<15 min";
  return `${minutes} min`;
}
