"use client";

import { useState, type FormEvent } from "react";
import { SelectField } from "@/components/fields";
import { primaryButtonClass, secondaryButtonClass } from "@/components/ui-styles";
import { DAY_TYPES } from "@/features/day-plan/day-types";
import type { DayType } from "@/types/database";

/** Monday first on screen. `index` is the position in the stored plan, which starts on Sunday. */
export const WEEKDAYS = [
  { index: 1, label: "Monday" },
  { index: 2, label: "Tuesday" },
  { index: 3, label: "Wednesday" },
  { index: 4, label: "Thursday" },
  { index: 5, label: "Friday" },
  { index: 6, label: "Saturday" },
  { index: 0, label: "Sunday" },
];

type Props = {
  weekPlan: readonly DayType[];
  isSaving: boolean;
  onSave: (weekPlan: DayType[]) => Promise<boolean>;
  onClose: () => void;
};

export function WeekPlanForm({ weekPlan, isSaving, onSave, onClose }: Props) {
  const [draft, setDraft] = useState(weekPlan);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (await onSave([...draft])) onClose();
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4">
      <p className="text-sm text-secondary">
        Used for every day where you haven&apos;t picked a day type yourself.
      </p>
      <div className="grid grid-cols-2 gap-3">
        {WEEKDAYS.map(({ index, label }) => (
          <SelectField
            key={index}
            label={label}
            value={draft[index]}
            options={DAY_TYPES}
            onChange={(dayType) => setDraft(draft.with(index, dayType))}
          />
        ))}
      </div>
      <div className="flex gap-2">
        <button type="submit" disabled={isSaving} className={primaryButtonClass}>
          Save week plan
        </button>
        <button type="button" onClick={onClose} className={secondaryButtonClass}>
          Cancel
        </button>
      </div>
    </form>
  );
}
