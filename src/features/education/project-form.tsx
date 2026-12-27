"use client";

import { useState, type FormEvent } from "react";
import { getNameError, TextField } from "@/components/fields";
import { cardClass, primaryButtonClass } from "@/components/ui-styles";
import type { BuildProject, NewProject } from "@/features/education/data";
import { useDraftId } from "@/lib/use-draft-id";

type Props = {
  projects: readonly BuildProject[];
  isSaving: boolean;
  onAdd: (project: NewProject) => Promise<boolean>;
};

export function ProjectForm({ projects, isSaving, onAdd }: Props) {
  const [name, setName] = useState("");
  const [nextAction, setNextAction] = useState("");
  const draftId = useDraftId();
  const nameError = getNameError({ name, existing: projects, ownId: draftId.current });

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!name.trim() || nameError) return;
    const isSaved = await onAdd({
      id: draftId.ensure(),
      name: name.trim(),
      next_action: nextAction.trim() || null,
    });
    if (!isSaved) return;
    draftId.reset();
    setName("");
    setNextAction("");
  }

  return (
    <form onSubmit={handleSubmit} className={`${cardClass} grid gap-4`}>
      <h3 className="font-semibold">Add a project</h3>
      <TextField label="Name" value={name} onChange={setName} required error={nameError} />
      <TextField
        label="Next action (optional)"
        value={nextAction}
        onChange={setNextAction}
        placeholder="Write the first draft"
      />
      <button type="submit" disabled={isSaving || nameError !== null} className={primaryButtonClass}>
        Add project
      </button>
    </form>
  );
}
