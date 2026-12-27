import { getGaps, type DayState } from "@/features/assistant/day-state";
import { getDirective } from "@/features/assistant/directive";
import { describeMacros, getPrepLabel, suggestMeals } from "@/features/nutrition/progress";
import { CATEGORIES, getLabel } from "@/features/wardrobe/options";
import { shuffleOutfit } from "@/features/wardrobe/outfit";
import { getDayType } from "@/features/day-plan/data";

const FOOD_WORDS = /\b(meals?|eat|food|protein|carbs?|cook|hungry|snack|lunch|dinner|breakfast)\b/i;
const OUTFIT_WORDS = /\b(outfit|wear|clothes|dress)\b/i;

function answerFood(state: DayState): string | null {
  const { food } = getGaps(state);
  if (!food || !state.fuel || !state.plan) return null;
  const missing = describeMacros(food.gap);
  if (!missing) return "Your protein and carb targets are hit. No extra meal needed.";

  const targets = state.plan.nutrition[getDayType(state.plan)];
  const [meal] = suggestMeals(state.fuel.templates, food.gap, targets);
  if (!meal) return `You still need ${missing}. Save a quick meal on Fuel so I can suggest one.`;
  return `Make ${meal.name} (${getPrepLabel(meal.prep_minutes)}): ${meal.protein_g} g protein, ${meal.carbs_g} g carbs. You still need ${missing}.`;
}

function answerOutfit({ wardrobe }: DayState): string | null {
  if (!wardrobe) return null;
  const { items, outfit, previousOutfit } = wardrobe;
  const result = shuffleOutfit({
    items,
    conditions: { weather: "all", occasion: "any" },
    yesterday: previousOutfit,
    current: outfit,
  });
  if ("missing" in result) {
    const slots = result.missing.map((slot) => getLabel(CATEGORIES, slot).toLowerCase());
    return `Nothing clean for: ${slots.join(", ")}. Do the laundry first.`;
  }
  if ("onlyYesterday" in result) return "Only yesterday's outfit is clean. Do the laundry today.";
  const names = CATEGORIES.flatMap(
    ({ value }) => items.find(({ id }) => id === result.outfit[value])?.name ?? [],
  );
  return `Wear ${names.join(", ")}.`;
}

/** Answers from the app's own rules, for when Gemini can't. */
export function getLocalAnswer(message: string, state: DayState): string {
  const answer = OUTFIT_WORDS.test(message)
    ? answerOutfit(state)
    : FOOD_WORDS.test(message)
      ? answerFood(state)
      : null;
  return answer ?? getDirective(state).text;
}
