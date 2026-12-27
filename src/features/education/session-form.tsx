"use client";

import { useState, type FormEvent } from "react";
import { cardClass, filterPillClass, inputClass, primaryButtonClass } from "@/components/ui-styles";
import type { BuildProject, LoggedSession } from "@/features/education/data";
import { useDraftId } from "@/lib/use-draft-id";

const QUICK_MINUTES = [15, 30, 45, 60, 90];

type Props = {
  projects: BuildProject[];
  isSaving: boolean;
  onAdd: (session: LoggedSession) => Promise<boolean>;
};

export function SessionForm({ projects, isSaving, onAdd }: Props) {
  const [chosenId, setChosenId] = useState<string | null>(null);
  const [minutes, setMinutes] = useState("30");
  const [outcome, setOutcome] = useState("");
  const draftId = useDraftId();

  // Falls back to the first project when nothing is chosen or the chosen one is no longer active.
  const project = projects.find(({ id }) => id === chosenId) ?? projects[0];

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const isSaved = await onAdd({
      id: draftId.ensure(),
      project_id: project?.id ?? null,
      minutes: Number(minutes),
      outcome: outcome.trim() || null,
    });
    if (!isSaved) return;
    draftId.reset();
    setOutcome("");
  }

  return (
    <form onSubmit={handleSubmit} className={`${cardClass} grid gap-4`}>
      <h2 className="font-semibold">Log a session</h2>

      {projects.length > 0 && (
        <label className="text-sm font-medium">
          Project
          <select value={project?.id} onChange={(event) => setChosenId(event.target.value)} className={inputClass}>
            {projects.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </label>
      )}

      <div>
        <label className="text-sm font-medium">
          Minutes
          <input
            type="number"
            inputMode="numeric"
            min={1}
            max={1440}
            required
            value={minutes}
            onChange={(event) => setMinutes(event.target.value)}
            className={inputClass}
          />
        </label>
        <div className="mt-2 grid grid-cols-5 gap-2">
          {QUICK_MINUTES.map((value) => (
            <button
              key={value}
              type="button"
              aria-label={`${value} minutes`}
              aria-pressed={minutes === String(value)}
              onClick={() => setMinutes(String(value))}
              className={filterPillClass}
            >
              {value}
            </button>
          ))}
        </div>
      </div>

      <label className="text-sm font-medium">
        Outcome (optional)
        <input
          type="text"
          value={outcome}
          onChange={(event) => setOutcome(event.target.value)}
          placeholder="Finished the login page"
          className={inputClass}
        />
      </label>

      <button type="submit" disabled={isSaving} className={primaryButtonClass}>
        Log session
      </button>
    </form>
  );
}
