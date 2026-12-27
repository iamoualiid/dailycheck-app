import { requireBrowserClient } from "@/lib/supabase/client";
import type { Meal, MealTemplate } from "@/types/database";

export type Template = Pick<
  MealTemplate,
  "id" | "name" | "protein_g" | "carbs_g" | "prep_minutes" | "ingredients"
>;
/** Name and macros are a copy, so editing a template never changes logged meals. */
export type LoggedMeal = Pick<Meal, "id" | "template_id" | "name" | "protein_g" | "carbs_g">;
export type FuelDay = { templates: Template[]; meals: LoggedMeal[] };

export async function loadFuelDay(date: string): Promise<FuelDay> {
  const supabase = requireBrowserClient();
  const [templates, meals] = await Promise.all([
    supabase
      .from("meal_templates")
      .select("id, name, protein_g, carbs_g, prep_minutes, ingredients")
      .order("created_at")
      .order("name"),
    supabase
      .from("meals")
      .select("id, template_id, name, protein_g, carbs_g")
      .eq("eaten_on", date)
      .order("created_at"),
  ]);
  if (templates.error) throw templates.error;
  if (meals.error) throw meals.error;
  return { templates: templates.data, meals: meals.data };
}

/** Upserts by id, so repeating a save never logs the meal twice. */
export async function saveMeal(date: string, meal: LoggedMeal): Promise<void> {
  const { error } = await requireBrowserClient()
    .from("meals")
    .upsert({ ...meal, eaten_on: date });
  if (error) throw error;
}

export async function deleteMeal(id: string): Promise<void> {
  const { error } = await requireBrowserClient().from("meals").delete().eq("id", id);
  if (error) throw error;
}

/** Creates or updates. */
export async function saveTemplate(template: Template): Promise<void> {
  const { error } = await requireBrowserClient().from("meal_templates").upsert(template);
  if (error) throw error;
}

/** Logged meals stay. They only lose the link to the template. */
export async function deleteTemplate(id: string): Promise<void> {
  const { error } = await requireBrowserClient().from("meal_templates").delete().eq("id", id);
  if (error) throw error;
}
