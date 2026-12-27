"use client";

import { useState, type FormEvent } from "react";
import { Checkbox } from "@/components/checkbox";
import { getNameError, NumberField, TextField } from "@/components/fields";
import { primaryButtonClass, secondaryButtonClass } from "@/components/ui-styles";
import type { LoggedMeal, Template } from "@/features/nutrition/data";
import { useDraftId } from "@/lib/use-draft-id";

type FieldsProps = {
  draft: Draft;
  onChange: (draft: Draft) => void;
  nameError: string | null;
  hasTemplateFields: boolean;
};

type Draft = { name: string; protein: string; carbs: string; prep: string; ingredients: string };

const EMPTY_DRAFT: Draft = { name: "", protein: "", carbs: "", prep: "10", ingredients: "" };

function toDraft(template: Template): Draft {
  return {
    name: template.name,
    protein: String(template.protein_g),
    carbs: String(template.carbs_g),
    prep: String(template.prep_minutes),
    ingredients: template.ingredients.join(", "),
  };
}

function toTemplate(id: string, draft: Draft): Template {
  return {
    id,
    name: draft.name.trim(),
    protein_g: Number(draft.protein),
    carbs_g: Number(draft.carbs),
    prep_minutes: Number(draft.prep),
    ingredients: draft.ingredients
      .split(",")
      .map((ingredient) => ingredient.trim())
      .filter(Boolean),
  };
}

function MealFields({ draft, onChange, nameError, hasTemplateFields }: FieldsProps) {
  const set = (field: keyof Draft) => (value: string) => onChange({ ...draft, [field]: value });
  return (
    <>
      <TextField label="Name" value={draft.name} onChange={set("name")} required error={nameError} />
      <div className="grid grid-cols-2 gap-3">
        <NumberField label="Protein (g)" value={draft.protein} onChange={set("protein")} max={500} />
        <NumberField label="Carbs (g)" value={draft.carbs} onChange={set("carbs")} max={1000} />
      </div>
      {hasTemplateFields && (
        <>
          <NumberField label="Prep time (minutes)" value={draft.prep} onChange={set("prep")} max={240} />
          <TextField
            label="Ingredients, separated by commas (optional)"
            value={draft.ingredients}
            onChange={set("ingredients")}
            placeholder="4 eggs, 2 slices bread"
          />
        </>
      )}
    </>
  );
}

type TemplateFormProps = {
  /** Leave out to add a new template. */
  template?: Template;
  templates: readonly Template[];
  isSaving: boolean;
  onSave: (template: Template) => Promise<boolean>;
  onClose: () => void;
};

export function TemplateForm({ template, templates, isSaving, onSave, onClose }: TemplateFormProps) {
  const [draft, setDraft] = useState(template ? toDraft(template) : EMPTY_DRAFT);
  const draftId = useDraftId();
  const nameError = getNameError({
    name: draft.name,
    existing: templates,
    ownId: template?.id ?? draftId.current,
  });

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!draft.name.trim() || nameError) return;
    if (await onSave(toTemplate(template?.id ?? draftId.ensure(), draft))) onClose();
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4">
      <MealFields draft={draft} onChange={setDraft} nameError={nameError} hasTemplateFields />
      <div className="flex gap-2">
        <button type="submit" disabled={isSaving || nameError !== null} className={primaryButtonClass}>
          Save meal
        </button>
        <button type="button" onClick={onClose} className={secondaryButtonClass}>
          Cancel
        </button>
      </div>
    </form>
  );
}

type CustomMealFormProps = {
  templates: readonly Template[];
  isSaving: boolean;
  onLog: (meal: LoggedMeal, template: Template | null) => Promise<boolean>;
  onClose: () => void;
};

export function CustomMealForm({ templates, isSaving, onLog, onClose }: CustomMealFormProps) {
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const [isTemplate, setIsTemplate] = useState(false);
  const mealId = useDraftId();
  const templateId = useDraftId();
  const nameError = isTemplate
    ? getNameError({ name: draft.name, existing: templates, ownId: templateId.current })
    : null;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!draft.name.trim() || nameError) return;
    const template = isTemplate ? toTemplate(templateId.ensure(), draft) : null;
    const isSaved = await onLog(
      {
        id: mealId.ensure(),
        template_id: template?.id ?? null,
        name: draft.name.trim(),
        protein_g: Number(draft.protein),
        carbs_g: Number(draft.carbs),
      },
      template,
    );
    if (isSaved) onClose();
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4">
      <MealFields draft={draft} onChange={setDraft} nameError={nameError} hasTemplateFields={isTemplate} />
      <label className="flex min-h-11 cursor-pointer items-center gap-3 font-medium">
        <Checkbox checked={isTemplate} onChange={setIsTemplate} tone="protein" />
        Save to quick meals
      </label>
      <div className="flex gap-2">
        <button type="submit" disabled={isSaving || nameError !== null} className={primaryButtonClass}>
          Log meal
        </button>
        <button type="button" onClick={onClose} className={secondaryButtonClass}>
          Cancel
        </button>
      </div>
    </form>
  );
}
