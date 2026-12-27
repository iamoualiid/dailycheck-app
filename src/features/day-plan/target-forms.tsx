"use client";

import { TargetsForm } from "@/features/day-plan/targets-form";
import type { useDayPlan } from "@/features/day-plan/use-day-plan";

type Props = { plan: ReturnType<typeof useDayPlan>; onClose: () => void };

const BUILD_FIELDS = [{ key: "minutes", label: "Minutes", max: 1440 }] as const;

export function BuildTargetsForm({ plan, onClose }: Props) {
  if (!plan.data) return null;
  const { gym, cardio, rest } = plan.data.buildMinutes;
  return (
    <TargetsForm
      fields={BUILD_FIELDS}
      values={{ gym: { minutes: gym }, cardio: { minutes: cardio }, rest: { minutes: rest } }}
      isSaving={plan.isSaving}
      onSave={(values) =>
        plan.saveBuildMinutes({
          gym: values.gym.minutes,
          cardio: values.cardio.minutes,
          rest: values.rest.minutes,
        })
      }
      onClose={onClose}
    />
  );
}

const NUTRITION_FIELDS = [
  { key: "protein_g", label: "Protein (g)", max: 500 },
  { key: "carbs_g", label: "Carbs (g)", max: 1000 },
] as const;

export function NutritionTargetsForm({ plan, onClose }: Props) {
  if (!plan.data) return null;
  return (
    <TargetsForm
      fields={NUTRITION_FIELDS}
      values={plan.data.nutrition}
      note="Applies from this day on. Earlier days keep their targets."
      isSaving={plan.isSaving}
      onSave={plan.saveNutrition}
      onClose={onClose}
    />
  );
}
