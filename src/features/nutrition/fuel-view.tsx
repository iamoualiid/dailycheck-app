"use client";

import { useState } from "react";
import { Badge } from "@/components/badge";
import { DaySwitch } from "@/components/day-switch";
import {
  cardClass,
  dangerButtonClass,
  emptyClass,
  listClass,
  primaryButtonClass,
  secondaryButtonClass,
  sectionTitleClass,
} from "@/components/ui-styles";
import { PageHeader } from "@/components/page-header";
import { Icon } from "@/components/icon";
import { ProgressBar } from "@/components/progress-bar";
import { RemoteStatus } from "@/components/remote-status";
import { NutritionTargetsForm } from "@/features/day-plan/target-forms";
import { useDayPlan } from "@/features/day-plan/use-day-plan";
import { DAY_TYPES } from "@/features/day-plan/day-types";
import type { Template } from "@/features/nutrition/data";
import { CustomMealForm, TemplateForm } from "@/features/nutrition/meal-form";
import { describeMacros, getFuelProgress, suggestMeals } from "@/features/nutrition/progress";
import { MacroBadges } from "@/features/nutrition/macro-badges";
import { TemplateRow } from "@/features/nutrition/template-row";
import { useFuel } from "@/features/nutrition/use-fuel";
import { useNow } from "@/lib/use-now";
import { useSelectedDay } from "@/lib/use-selected-day";

const SUGGEST_FROM_HOUR = 18;

export function FuelView() {
  const now = useNow();
  const { date, isYesterday } = useSelectedDay();
  const plan = useDayPlan(date);
  const fuel = useFuel(date);
  const [openForm, setOpenForm] = useState<"targets" | "custom" | "template" | null>(null);
  const closeForm = () => setOpenForm(null);

  const content = () => {
    if (!fuel.data || !plan.data || !plan.dayType) return null;
    const { templates, meals } = fuel.data;
    const targets = plan.data.nutrition[plan.dayType];
    const { eaten, gap, protein, carbs } = getFuelProgress(meals, targets);
    const missing = describeMacros(gap);
    const isSuggestionTime = !isYesterday && now !== null && now.getHours() >= SUGGEST_FROM_HOUR;
    const suggestions = isSuggestionTime && missing ? suggestMeals(templates, gap, targets) : [];
    const dayLabel = DAY_TYPES.find(({ value }) => value === plan.dayType)?.label;

    return (
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <div className="grid gap-5">
          <section className={`${cardClass} grid gap-4`}>
            <div className="grid grid-cols-2 gap-3">
              <MacroTile
                label="Protein"
                tone="protein"
                eaten={eaten.protein_g}
                target={targets.protein_g}
                value={protein}
              />
              <MacroTile
                label="Carbs"
                tone="carbs"
                eaten={eaten.carbs_g}
                target={targets.carbs_g}
                value={carbs}
              />
            </div>
            <p className="font-semibold">{missing ? `${missing} to go.` : "Targets hit."}</p>
            {openForm === "targets" ? (
              <NutritionTargetsForm plan={plan} onClose={closeForm} />
            ) : (
              <div className="flex items-center justify-between gap-3 border-t border-line pt-3">
                <p className="text-sm text-secondary">{dayLabel} targets</p>
                <button type="button" onClick={() => setOpenForm("targets")} className={secondaryButtonClass}>
                  Edit targets
                </button>
              </div>
            )}
          </section>

          {suggestions.length > 0 && <Suggestions templates={suggestions} onLog={fuel.logTemplate} />}

          {meals.length === 0 && (
            <p className={emptyClass}>
              {isYesterday ? "No meals logged for yesterday." : "Nothing logged yet. Tap Log on a quick meal."}
            </p>
          )}
          {meals.length > 0 && (
            <section>
              <h2 className={`${sectionTitleClass} mb-2`}>
                {isYesterday ? "Eaten yesterday" : "Eaten today"}
              </h2>
              <ul className={listClass}>
                {meals.map((meal) => (
                  <li key={meal.id} className="flex items-center justify-between gap-3 py-3 pr-2 pl-4">
                    <div className="min-w-0">
                      <p className="font-medium wrap-anywhere">{meal.name}</p>
                      <MacroBadges {...meal} />
                    </div>
                    <button
                      type="button"
                      onClick={() => void fuel.deleteMeal(meal.id)}
                      aria-label={`Delete ${meal.name}`}
                      className={dangerButtonClass}
                    >
                      Delete
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <section className="grid gap-3">
          <h2 className={sectionTitleClass}>Quick meals</h2>
          {templates.length > 0 && (
            <ul className={listClass}>
              {templates.map((template) => (
                <TemplateRow
                  key={template.id}
                  template={template}
                  templates={templates}
                  isSaving={fuel.isSaving}
                  onLog={fuel.logTemplate}
                  onSave={fuel.saveTemplate}
                  onDelete={fuel.deleteTemplate}
                />
              ))}
            </ul>
          )}

          {openForm === "custom" && (
            <div className={cardClass}>
              <h3 className="mb-3 font-semibold">Log a custom meal</h3>
              <CustomMealForm
                templates={templates}
                isSaving={fuel.isSaving}
                onLog={fuel.logCustomMeal}
                onClose={closeForm}
              />
            </div>
          )}
          {openForm === "template" && (
            <div className={cardClass}>
              <h3 className="mb-3 font-semibold">Add a quick meal</h3>
              <TemplateForm
                templates={templates}
                isSaving={fuel.isSaving}
                onSave={fuel.saveTemplate}
                onClose={closeForm}
              />
            </div>
          )}
          {openForm !== "custom" && openForm !== "template" && (
            <div className="grid grid-cols-2 gap-3">
              <button type="button" onClick={() => setOpenForm("custom")} className={secondaryButtonClass}>
                Log custom meal
              </button>
              <button type="button" onClick={() => setOpenForm("template")} className={secondaryButtonClass}>
                Add quick meal
              </button>
            </div>
          )}
        </section>
      </div>
    );
  };

  return (
    <div className="grid gap-5">
      <PageHeader href="/fuel" title="Fuel" intro="Protein and carbs, nothing else to count." action={<DaySwitch />} />
      <RemoteStatus sources={[fuel, plan]} />
      {content()}
    </div>
  );
}

type MacroTileProps = {
  label: string;
  tone: "protein" | "carbs";
  eaten: number;
  target: number;
  value: number;
};

function MacroTile({ label, tone, eaten, target, value }: MacroTileProps) {
  return (
    <div className="rounded-xl border border-line-soft bg-nested p-3">
      <Badge tone={tone}>{label}</Badge>
      <p className="mt-3 text-3xl leading-none font-bold font-stretch-semi-condensed">{eaten} g</p>
      <p className="mt-1 mb-3 text-sm text-secondary">of {target} g</p>
      <ProgressBar value={value} label={`${label} progress`} tone={tone} />
    </div>
  );
}

type SuggestionsProps = { templates: Template[]; onLog: (template: Template) => void };

function Suggestions({ templates, onLog }: SuggestionsProps) {
  return (
    <section className={cardClass}>
      <h2 className="font-semibold">Close the gap tonight</h2>
      <ul className="mt-3 grid gap-3">
        {templates.map((template) => (
          <li key={template.id} className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="font-medium wrap-anywhere">{template.name}</p>
              <MacroBadges {...template} />
            </div>
            <button
              type="button"
              onClick={() => onLog(template)}
              aria-label={`Log ${template.name}`}
              className={`${primaryButtonClass} shrink-0`}
            >
              <Icon className="size-4">
                <path d="M12 5v14M5 12h14" />
              </Icon>
              Log
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
