"use client";

import {
  getDayType,
  loadDayPlan,
  saveBuildMinutes,
  saveDayType,
  saveNutrition,
  saveProfile,
  saveWeekPlan,
} from "@/features/day-plan/data";
import type { NutritionTargets, PerDayType } from "@/features/day-plan/day-types";
import type { Profile } from "@/features/day-plan/profile";
import { useRemoteData } from "@/lib/use-remote-data";
import type { DayType } from "@/types/database";

/** Day type, targets and personal settings for one date. */
export function useDayPlan(date: string | null) {
  const { save, ...remote } = useRemoteData(date, loadDayPlan, { worksLocally: true });

  return {
    ...remote,
    dayType: remote.data && getDayType(remote.data),
    selectDayType(dayType: DayType) {
      if (!date) return;
      void save(() => saveDayType(date, dayType), {
        update: (plan) => ({ ...plan, chosenDayType: dayType }),
      });
    },
    saveWeekPlan: (weekPlan: DayType[]) =>
      save(() => saveWeekPlan(weekPlan), {
        update: (plan) => ({ ...plan, weekPlan }),
        canRetry: false,
      }),
    saveProfile: (change: Partial<Profile>) =>
      save(() => saveProfile(change), {
        update: (plan) => ({ ...plan, profile: { ...plan.profile, ...change } }),
        canRetry: false,
      }),
    saveBuildMinutes: (buildMinutes: PerDayType<number>) =>
      save(() => saveBuildMinutes(buildMinutes), {
        update: (plan) => ({ ...plan, buildMinutes }),
        canRetry: false,
      }),
    async saveNutrition(nutrition: PerDayType<NutritionTargets>) {
      if (!date) return false;
      return save(() => saveNutrition(date, nutrition), {
        update: (plan) => ({ ...plan, nutrition }),
        canRetry: false,
      });
    },
  };
}
