"use client";

import { useState, type FormEvent } from "react";
import { NumberField, SelectField, TextField, TimeField, type Option } from "@/components/fields";
import { primaryButtonClass, secondaryButtonClass } from "@/components/ui-styles";
import type { Profile } from "@/features/day-plan/profile";
import type { AssistantTone } from "@/types/database";

export const TONES: readonly Option<AssistantTone>[] = [
  { value: "direct", label: "Direct" },
  { value: "supportive", label: "Supportive" },
  { value: "minimal", label: "Minimal" },
];

type Props = {
  profile: Profile;
  isSaving: boolean;
  onSave: (change: Partial<Profile>) => Promise<boolean>;
  onClose: () => void;
};

export function AboutForm({ profile, isSaving, onSave, onClose }: Props) {
  const [name, setName] = useState(profile.display_name);
  const [city, setCity] = useState(profile.city);
  const [weight, setWeight] = useState(String(profile.weight_kg));
  const [tone, setTone] = useState(profile.assistant_tone);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!city.trim()) return;
    const isSaved = await onSave({
      display_name: name.trim(),
      city: city.trim(),
      weight_kg: Number(weight),
      assistant_tone: tone,
    });
    if (isSaved) onClose();
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4">
      <TextField label="Name" value={name} onChange={setName} placeholder="What should I call you?" maxLength={40} />
      <div className="grid grid-cols-2 gap-3">
        <TextField label="City" value={city} onChange={setCity} maxLength={60} required />
        <NumberField label="Weight (kg)" value={weight} onChange={setWeight} min={30} max={250} step={0.1} />
      </div>
      <SelectField label="Assistant tone" value={tone} options={TONES} onChange={setTone} />
      <FormButtons isSaving={isSaving} onClose={onClose} />
    </form>
  );
}

export function ScheduleForm({ profile, isSaving, onSave, onClose }: Props) {
  const [wake, setWake] = useState(profile.wake_time);
  const [workStart, setWorkStart] = useState(profile.work_start);
  const [workEnd, setWorkEnd] = useState(profile.work_end);
  const [evening, setEvening] = useState(profile.evening_start);
  // HH:MM strings sort in time order. The database has the same check.
  const isInOrder = wake <= workStart && workStart < workEnd && workEnd < evening;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!isInOrder) return;
    const isSaved = await onSave({
      wake_time: wake,
      work_start: workStart,
      work_end: workEnd,
      evening_start: evening,
    });
    if (isSaved) onClose();
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4">
      <div className="grid grid-cols-2 gap-3">
        <TimeField label="Wake up" value={wake} onChange={setWake} />
        <TimeField label="Evening starts" value={evening} onChange={setEvening} />
        <TimeField label="Work starts" value={workStart} onChange={setWorkStart} />
        <TimeField label="Work ends" value={workEnd} onChange={setWorkEnd} />
      </div>
      {!isInOrder && (
        <p role="alert" className="text-sm font-medium text-danger">
          Keep the times in order: wake up, work starts, work ends, evening starts.
        </p>
      )}
      <FormButtons isSaving={isSaving} isDisabled={!isInOrder} onClose={onClose} />
    </form>
  );
}

type FormButtonsProps = { isSaving: boolean; isDisabled?: boolean; onClose: () => void };

function FormButtons({ isSaving, isDisabled = false, onClose }: FormButtonsProps) {
  return (
    <div className="flex gap-2">
      <button type="submit" disabled={isSaving || isDisabled} className={primaryButtonClass}>
        Save
      </button>
      <button type="button" onClick={onClose} className={secondaryButtonClass}>
        Cancel
      </button>
    </div>
  );
}
