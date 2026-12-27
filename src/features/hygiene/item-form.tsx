"use client";

import { useState, type FormEvent } from "react";
import { getNameError, SelectField, TextField, type Option } from "@/components/fields";
import { primaryButtonClass, secondaryButtonClass } from "@/components/ui-styles";
import type { ManagedItem } from "@/features/hygiene/checklist";
import { useDraftId } from "@/lib/use-draft-id";
import type { HygieneFrequency, HygieneTimeOfDay } from "@/types/database";

const TIMES: readonly Option<HygieneTimeOfDay>[] = [
  { value: "morning", label: "Morning" },
  { value: "evening", label: "Evening" },
  { value: "anytime", label: "Anytime" },
];
const FREQUENCIES: readonly Option<HygieneFrequency>[] = [
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
];

type Props = {
  /** Leave out to add a new item. */
  item?: ManagedItem;
  items: readonly ManagedItem[];
  isSaving: boolean;
  onSave: (item: ManagedItem) => Promise<boolean>;
  onClose?: () => void;
};

export function ItemForm({ item, items, isSaving, onSave, onClose }: Props) {
  const [name, setName] = useState(item?.name ?? "");
  const [timeOfDay, setTimeOfDay] = useState<HygieneTimeOfDay>(item?.time_of_day ?? "morning");
  const [frequency, setFrequency] = useState<HygieneFrequency>(item?.frequency ?? "daily");
  const draftId = useDraftId();

  // The row being saved is already in the list, so it must not clash with itself.
  const nameError = getNameError({ name, existing: items, ownId: item?.id ?? draftId.current });

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!name.trim() || nameError) return;
    const lastPosition = Math.max(0, ...items.map((other) => other.sort_order));
    const isSaved = await onSave({
      id: item?.id ?? draftId.ensure(),
      name: name.trim(),
      time_of_day: timeOfDay,
      frequency,
      sort_order: item?.sort_order ?? lastPosition + 10,
      is_active: item?.is_active ?? true,
    });
    if (!isSaved) return;
    draftId.reset();
    if (!item) setName("");
    onClose?.();
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4">
      <TextField label="Name" value={name} onChange={setName} required error={nameError} />
      <div className="grid grid-cols-2 gap-3">
        <SelectField label="Time" value={timeOfDay} options={TIMES} onChange={setTimeOfDay} />
        <SelectField label="Repeats" value={frequency} options={FREQUENCIES} onChange={setFrequency} />
      </div>
      <div className="flex gap-2">
        <button type="submit" disabled={isSaving || nameError !== null} className={primaryButtonClass}>
          {item ? "Save" : "Add item"}
        </button>
        {onClose && (
          <button type="button" onClick={onClose} className={secondaryButtonClass}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
