"use client";

import { useState } from "react";
import { ConfirmButton } from "@/components/confirm-button";
import { Icon } from "@/components/icon";
import { ghostButtonClass, secondaryButtonClass } from "@/components/ui-styles";
import type { Template } from "@/features/nutrition/data";
import { TemplateForm } from "@/features/nutrition/meal-form";
import { MacroBadges } from "@/features/nutrition/macro-badges";
import { getPrepLabel } from "@/features/nutrition/progress";

type Props = {
  template: Template;
  templates: readonly Template[];
  isSaving: boolean;
  onLog: (template: Template) => void;
  onSave: (template: Template) => Promise<boolean>;
  onDelete: (id: string) => Promise<boolean>;
};

export function TemplateRow({ template, templates, isSaving, onLog, onSave, onDelete }: Props) {
  const [isEditing, setIsEditing] = useState(false);

  if (isEditing) {
    return (
      <li className="grid gap-2 p-4">
        <TemplateForm
          template={template}
          templates={templates}
          isSaving={isSaving}
          onSave={onSave}
          onClose={() => setIsEditing(false)}
        />
        <div>
          <ConfirmButton
            label="Delete from quick meals"
            confirmLabel="Tap again to delete"
            onConfirm={() => void onDelete(template.id)}
          />
        </div>
      </li>
    );
  }

  return (
    <li className="flex items-start gap-3 p-4">
      <div className="min-w-0 flex-1">
        <p className="font-semibold wrap-anywhere">{template.name}</p>
        <MacroBadges {...template} />
        <p className="mt-2 text-xs wrap-anywhere text-muted">
          {[getPrepLabel(template.prep_minutes), ...template.ingredients].join(" · ")}
        </p>
      </div>
      <div className="flex shrink-0 flex-col gap-1">
        <button
          type="button"
          onClick={() => onLog(template)}
          aria-label={`Log ${template.name}`}
          className={secondaryButtonClass}
        >
          <Icon className="size-4 text-protein">
            <path d="M12 5v14M5 12h14" />
          </Icon>
          Log
        </button>
        <button
          type="button"
          onClick={() => setIsEditing(true)}
          aria-label={`Edit ${template.name}`}
          className={ghostButtonClass}
        >
          Edit
        </button>
      </div>
    </li>
  );
}
