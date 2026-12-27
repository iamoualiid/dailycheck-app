"use client";

import { useState, type FormEvent } from "react";
import { cardClass, inputClass, primaryButtonClass, secondaryButtonClass } from "@/components/ui-styles";
import type { BuildProject, ProjectChange } from "@/features/education/data";

type Props = {
  project: BuildProject;
  isSaving: boolean;
  onUpdate: (id: string, change: ProjectChange) => Promise<boolean>;
};

export function ProjectCard({ project, isSaving, onUpdate }: Props) {
  const [draft, setDraft] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (draft === null) return;
    const isSaved = await onUpdate(project.id, { next_action: draft.trim() || null });
    if (isSaved) setDraft(null);
  }

  return (
    <li className={cardClass}>
      <h3 className="font-semibold">{project.name}</h3>
      {draft === null ? (
        <>
          <p className="mt-1 text-sm text-pretty text-secondary">
            {project.next_action ? `Next: ${project.next_action}` : "No next action set."}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className={secondaryButtonClass} onClick={() => setDraft(project.next_action ?? "")}>
              Edit next action
            </button>
            <button
              type="button"
              className={secondaryButtonClass}
              disabled={isSaving}
              onClick={() => void onUpdate(project.id, { status: "paused" })}
            >
              Pause
            </button>
            <button
              type="button"
              className={secondaryButtonClass}
              disabled={isSaving}
              onClick={() => void onUpdate(project.id, { status: "done" })}
            >
              Done
            </button>
          </div>
        </>
      ) : (
        <form onSubmit={handleSubmit} className="mt-3 grid gap-3">
          <label className="text-sm font-medium">
            Next action
            <input
              type="text"
              autoFocus
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              className={inputClass}
            />
          </label>
          <div className="flex gap-2">
            <button type="submit" disabled={isSaving} className={primaryButtonClass}>
              Save
            </button>
            <button type="button" className={secondaryButtonClass} onClick={() => setDraft(null)}>
              Cancel
            </button>
          </div>
        </form>
      )}
    </li>
  );
}
