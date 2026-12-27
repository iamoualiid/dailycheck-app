import { getExecutionScore, WEIGHTS } from "@/features/dashboard/score";
import { getDayType } from "@/features/day-plan/data";
import { getBuildProgress } from "@/features/education/progress";
import { countDone, getChecklist } from "@/features/hygiene/checklist";
import { getFuelProgress } from "@/features/nutrition/progress";
import type { ReviewData, ReviewDay } from "@/features/review/data";
import { getOutfitProgress } from "@/features/wardrobe/outfit";
import type { ModuleSummary } from "@/types/module-summary";

type ModuleId = ModuleSummary["id"];
type MissedItem = { name: string; missed: number; due: number };

/** Above this average, a module needs no attention next week. */
const GOOD_AVERAGE = 0.9;

function getDayResult({ plan, hygiene, sessions, meals, outfit }: ReviewDay) {
  const dayType = getDayType(plan);
  const checklist = getChecklist(hygiene);
  const build = getBuildProgress(sessions, plan.buildMinutes[dayType]);
  const food = getFuelProgress(meals, plan.nutrition[dayType]);
  const modules: { id: ModuleId; progress: number | null }[] = [
    { id: "hygiene", progress: checklist.length > 0 ? countDone(checklist) / checklist.length : null },
    { id: "build", progress: build.progress },
    { id: "fuel", progress: food.progress },
    { id: "wardrobe", progress: getOutfitProgress(outfit) },
  ];
  return {
    checklist,
    modules,
    score: getExecutionScore(modules) ?? 0,
    isProteinHit: food.protein === 1,
    isCarbsHit: food.carbs === 1,
  };
}

type DayResult = ReturnType<typeof getDayResult>;

const average = (values: readonly number[]) =>
  values.reduce((sum, value) => sum + value, 0) / values.length;

/** The daily item left open most often. A weekly item counts once, if it was never done. */
function getMostMissed(results: readonly DayResult[]): MissedItem | null {
  const counts = new Map<string, MissedItem & { isWeekly: boolean }>();
  for (const { checklist } of results) {
    for (const { id, name, frequency, isDone } of checklist) {
      const count = counts.get(id) ?? { name, missed: 0, due: 0, isWeekly: frequency === "weekly" };
      count.due += 1;
      count.missed += isDone ? 0 : 1;
      counts.set(id, count);
    }
  }

  const items = [...counts.values()].map(({ name, missed, due, isWeekly }) =>
    isWeekly ? { name, missed: missed === due ? 1 : 0, due: 1 } : { name, missed, due },
  );
  const worst = items.reduce<MissedItem | null>(
    (current, item) => (item.missed > (current?.missed ?? 0) ? item : current),
    null,
  );
  return worst;
}

function getMinutesByProject({ days, projects }: ReviewData) {
  const minutes = new Map<string | null, number>();
  for (const { project_id, minutes: spent } of days.flatMap((day) => day.sessions)) {
    minutes.set(project_id, (minutes.get(project_id) ?? 0) + spent);
  }
  return [...minutes]
    .map(([id, total]) => ({
      id: id ?? "none",
      name: projects.find((project) => project.id === id)?.name ?? "No project",
      minutes: total,
    }))
    .sort((a, b) => b.minutes - a.minutes);
}

/** The module that costs the most score points, or null when all of them are good. */
function getWeakestModule(results: readonly DayResult[]): ModuleId | null {
  const losses = (Object.keys(WEIGHTS) as ModuleId[]).flatMap((id) => {
    const values = results.flatMap(
      ({ modules }) => modules.find((module) => module.id === id)?.progress ?? [],
    );
    if (values.length === 0 || average(values) >= GOOD_AVERAGE) return [];
    return { id, loss: WEIGHTS[id] * (1 - average(values)) };
  });
  return losses.sort((a, b) => b.loss - a.loss)[0]?.id ?? null;
}

/** Null until there is at least one finished day. */
export function getWeeklyReview(data: ReviewData) {
  if (data.days.length === 0) return null;
  const results = data.days.map(getDayResult);
  const mostMissed = getMostMissed(results);
  const proteinHits = results.filter(({ isProteinHit }) => isProteinHit).length;
  const carbsHits = results.filter(({ isCarbsHit }) => isCarbsHit).length;
  const minutesByProject = getMinutesByProject(data);

  function getFocus(): string {
    const activeProject = data.projects.find(({ status }) => status === "active")?.name;
    switch (getWeakestModule(results)) {
      case "hygiene":
        return mostMissed
          ? `Finish hygiene every day, starting with ${mostMissed.name}.`
          : "Finish the hygiene list every day.";
      case "build":
        return `Open ${activeProject ?? "one project"} every day, even for 15 minutes.`;
      case "fuel":
        return proteinHits <= carbsHits
          ? "Hit your protein every day. Eat one saved quick meal before the evening."
          : "Hit your carbs every day. Eat one saved quick meal before the evening.";
      case "wardrobe":
        return "Pick your outfit first thing, every morning.";
      case null:
        return "Strong week. Keep exactly this pace.";
    }
  }

  return {
    dayCount: results.length,
    from: data.days[0].plan.date,
    to: data.days[results.length - 1].plan.date,
    averageScore: Math.round(average(results.map(({ score }) => score))),
    proteinHits,
    carbsHits,
    minutesByProject,
    totalMinutes: minutesByProject.reduce((sum, { minutes }) => sum + minutes, 0),
    mostMissed,
    focus: getFocus(),
  };
}
