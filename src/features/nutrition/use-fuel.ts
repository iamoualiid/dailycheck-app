"use client";

import {
  deleteMeal,
  deleteTemplate,
  loadFuelDay,
  saveMeal,
  saveTemplate,
  type LoggedMeal,
  type Template,
} from "@/features/nutrition/data";
import { removeById, upsertById } from "@/lib/collections";
import { useRemoteData } from "@/lib/use-remote-data";

export function useFuel(date: string | null) {
  const { save, ...remote } = useRemoteData(date, loadFuelDay);

  return {
    ...remote,
    /** One tap: copies the template into the day. */
    async logTemplate({ id, name, protein_g, carbs_g }: Template) {
      if (!date) return false;
      const meal = { id: crypto.randomUUID(), template_id: id, name, protein_g, carbs_g };
      return save(() => saveMeal(date, meal), {
        update: (day) => ({ ...day, meals: upsertById(day.meals, meal) }),
      });
    },
    /** Logs a custom meal and, if given, saves it as a template first. */
    async logCustomMeal(meal: LoggedMeal, template: Template | null) {
      if (!date) return false;
      return save(
        async () => {
          if (template) await saveTemplate(template);
          await saveMeal(date, meal);
        },
        {
          update: (day) => ({
            templates: template ? upsertById(day.templates, template) : day.templates,
            meals: upsertById(day.meals, meal),
          }),
          canRetry: false,
        },
      );
    },
    deleteMeal: (id: string) =>
      save(() => deleteMeal(id), {
        update: (day) => ({ ...day, meals: removeById(day.meals, id) }),
      }),
    saveTemplate: (template: Template) =>
      save(() => saveTemplate(template), {
        update: (day) => ({ ...day, templates: upsertById(day.templates, template) }),
        canRetry: false,
      }),
    deleteTemplate: (id: string) =>
      save(() => deleteTemplate(id), {
        update: (day) => ({ ...day, templates: removeById(day.templates, id) }),
      }),
  };
}
