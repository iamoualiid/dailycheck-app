"use client";

import { useState, type FormEvent } from "react";
import { inputClass, primaryButtonClass, secondaryButtonClass } from "@/components/ui-styles";
import { DAY_TYPES, type PerDayType } from "@/features/day-plan/day-types";
import type { DayType } from "@/types/database";

type Props<Field extends string> = {
  fields: readonly { key: Field; label: string; max: number }[];
  values: PerDayType<Record<Field, number>>;
  note?: string;
  isSaving: boolean;
  onSave: (values: PerDayType<Record<Field, number>>) => Promise<boolean>;
  onClose: () => void;
};

/** One row per day type, one column per field. */
export function TargetsForm<Field extends string>({
  fields,
  values,
  note,
  isSaving,
  onSave,
  onClose,
}: Props<Field>) {
  const [draft, setDraft] = useState<Record<string, string>>({});
  const cellKey = (dayType: DayType, field: Field) => `${dayType}.${field}`;
  const cellValue = (dayType: DayType, field: Field) =>
    draft[cellKey(dayType, field)] ?? String(values[dayType][field]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const readRow = (dayType: DayType) =>
      Object.fromEntries(
        fields.map(({ key }) => [key, Number(cellValue(dayType, key))]),
      ) as Record<Field, number>;

    const isSaved = await onSave({
      gym: readRow("gym"),
      cardio: readRow("cardio"),
      rest: readRow("rest"),
    });
    if (isSaved) onClose();
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-3">
      {DAY_TYPES.map(({ value: dayType, label: dayLabel }) => (
        <fieldset key={dayType}>
          <legend className="text-sm font-semibold">{dayLabel}</legend>
          <div className="mt-1 grid grid-cols-2 gap-3">
            {fields.map(({ key, label, max }) => (
              <label key={key} className="text-sm text-secondary">
                {label}
                <input
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={max}
                  required
                  value={cellValue(dayType, key)}
                  onChange={(event) =>
                    setDraft({ ...draft, [cellKey(dayType, key)]: event.target.value })
                  }
                  className={inputClass}
                />
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      {note && <p className="text-xs text-muted">{note}</p>}
      <div className="flex gap-2">
        <button type="submit" disabled={isSaving} className={primaryButtonClass}>
          Save targets
        </button>
        <button type="button" onClick={onClose} className={secondaryButtonClass}>
          Cancel
        </button>
      </div>
    </form>
  );
}
