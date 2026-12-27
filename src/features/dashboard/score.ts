import type { ModuleSummary } from "@/types/module-summary";

/** Share of the Daily Execution Score, in percent. Adds up to 100. */
export const WEIGHTS: Record<ModuleSummary["id"], number> = {
  hygiene: 30,
  build: 30,
  fuel: 30,
  wardrobe: 10,
};

/**
 * Weighted progress as 0 to 100. A module without data is left out and the others keep their
 * proportions. Null when no module has data.
 */
export function getExecutionScore(
  modules: readonly Pick<ModuleSummary, "id" | "progress">[],
): number | null {
  let total = 0;
  let weight = 0;
  for (const { id, progress } of modules) {
    if (progress === null) continue;
    total += WEIGHTS[id] * Math.min(1, Math.max(0, progress));
    weight += WEIGHTS[id];
  }
  return weight === 0 ? null : Math.round((total / weight) * 100);
}

/** Says how the score is made up, and names any module that is missing from it. */
export function getScoreNote(modules: readonly ModuleSummary[]): string {
  const missing = modules.filter(({ progress }) => progress === null).map(({ title }) => title);
  if (missing.length === modules.length) return "No data to score yet.";
  if (missing.length > 0) return `Not counting ${missing.join(", ")}: no data.`;
  return modules.map(({ id, title }) => `${title} ${WEIGHTS[id]}%`).join(", ");
}
