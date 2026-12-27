import { getDayType, type DayPlan } from "@/features/day-plan/data";
import type { BuildDay } from "@/features/education/data";
import { getBuildProgress } from "@/features/education/progress";
import { getChecklist, type HygieneDay } from "@/features/hygiene/checklist";
import type { FuelDay } from "@/features/nutrition/data";
import { getFuelProgress } from "@/features/nutrition/progress";
import type { WardrobeDay } from "@/features/wardrobe/data";
import { getOutfitProgress } from "@/features/wardrobe/outfit";

/** Everything the assistant knows about today. A module is null when it couldn't be loaded. */
export type DayState = {
  now: Date;
  plan: DayPlan | null;
  hygiene: HygieneDay | null;
  build: BuildDay | null;
  fuel: FuelDay | null;
  wardrobe: WardrobeDay | null;
};

/** What is still open today, per module. */
export function getGaps({ plan, hygiene, build, fuel, wardrobe }: DayState) {
  const dayType = plan && getDayType(plan);
  const project = build?.projects.find(({ status }) => status === "active") ?? null;
  const buildProgress =
    build && plan && dayType && getBuildProgress(build.sessions, plan.buildMinutes[dayType]);

  return {
    dayType,
    openHygiene: hygiene && getChecklist(hygiene).filter(({ isDone }) => !isDone),
    project,
    build: buildProgress && {
      ...buildProgress,
      minutesLeft: Math.max(0, buildProgress.target - buildProgress.minutes),
    },
    food: fuel && plan && dayType && getFuelProgress(fuel.meals, plan.nutrition[dayType]),
    isOutfitPicked: wardrobe && getOutfitProgress(wardrobe.outfit) === 1,
  };
}

export type Gaps = ReturnType<typeof getGaps>;
