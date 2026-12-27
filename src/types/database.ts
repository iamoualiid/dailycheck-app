/** Mirrors supabase/schema.sql. Change both together. */

export type DayType = "gym" | "cardio" | "rest";
export type HygieneTimeOfDay = "morning" | "evening" | "anytime";
export type HygieneFrequency = "daily" | "weekly";
export type ProjectStatus = "active" | "paused" | "done";
export type WardrobeCategory = "top" | "bottom" | "outerwear" | "shoes";
export type Weather = "warm" | "mild" | "cold" | "all";
export type Occasion = "casual" | "smart" | "sport" | "date";
export type AssistantTone = "direct" | "supportive" | "minimal";

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

type Base = {
  id: string;
  user_id: string;
  /** ISO timestamp */
  created_at: string;
};

type Timestamped = Base & {
  /** ISO timestamp, maintained by a trigger */
  updated_at: string;
};

/** Dates (`*_date`, `*_on`, `effective_from`) are local `YYYY-MM-DD` strings. */

export type DayLog = Timestamped & {
  log_date: string;
  day_type: DayType;
  note: string | null;
};

export type AppSettings = Timestamped & {
  build_minutes_gym: number;
  build_minutes_cardio: number;
  build_minutes_rest: number;
  /** Seven entries, Sunday first */
  week_plan: DayType[];
  /** Empty until it is filled in under Settings */
  display_name: string;
  city: string;
  weight_kg: number;
  /** Times are `HH:MM:SS`, always in this order through the day */
  wake_time: string;
  work_start: string;
  work_end: string;
  evening_start: string;
  assistant_tone: AssistantTone;
};

export type HygieneItem = Timestamped & {
  name: string;
  time_of_day: HygieneTimeOfDay;
  frequency: HygieneFrequency;
  sort_order: number;
  is_active: boolean;
};

export type HygieneCheck = Base & {
  item_id: string;
  check_date: string;
};

export type Project = Timestamped & {
  name: string;
  status: ProjectStatus;
  next_action: string | null;
  repo_url: string | null;
};

export type BuildSession = Timestamped & {
  project_id: string | null;
  session_date: string;
  minutes: number;
  outcome: string | null;
};

export type NutritionTarget = Timestamped & {
  day_type: DayType;
  effective_from: string;
  protein_g: number;
  carbs_g: number;
};

export type MealTemplate = Timestamped & {
  name: string;
  protein_g: number;
  carbs_g: number;
  prep_minutes: number;
  ingredients: string[];
};

export type Meal = Timestamped & {
  template_id: string | null;
  name: string;
  eaten_on: string;
  protein_g: number;
  carbs_g: number;
};

export type WardrobeItem = Timestamped & {
  name: string;
  category: WardrobeCategory;
  color_name: string;
  /** `#rrggbb` */
  color_hex: string;
  weather: Weather;
  occasion: Occasion;
  clean: boolean;
  /** Unused until photo uploads exist */
  photo_url: string | null;
  is_active: boolean;
};

export type OutfitLog = Timestamped & {
  worn_on: string;
  top_id: string | null;
  bottom_id: string | null;
  outerwear_id: string | null;
  shoes_id: string | null;
  note: string | null;
};

type NullableKeys<Row> = {
  [K in keyof Row]-?: null extends Row[K] ? K : never;
}[keyof Row];

type Simplify<T> = { [K in keyof T]: T[K] };

/** `Defaulted` lists the columns that have a database default, so inserts may omit them. */
type Table<Row extends Base, Defaulted extends keyof Row = never> = {
  Row: Simplify<Row>;
  Insert: Simplify<
    Omit<Row, OptionalKeys<Row, Defaulted>> & Partial<Pick<Row, OptionalKeys<Row, Defaulted>>>
  >;
  Update: Partial<Simplify<Row>>;
  Relationships: [];
};

type OptionalKeys<Row extends Base, Defaulted extends keyof Row> =
  | Defaulted
  | NullableKeys<Row>
  | Extract<keyof Row, keyof Timestamped>;

export type Database = {
  public: {
    Tables: {
      day_logs: Table<DayLog>;
      app_settings: Table<
        AppSettings,
        | "build_minutes_gym"
        | "build_minutes_cardio"
        | "build_minutes_rest"
        | "week_plan"
        | "display_name"
        | "city"
        | "weight_kg"
        | "wake_time"
        | "work_start"
        | "work_end"
        | "evening_start"
        | "assistant_tone"
      >;
      hygiene_items: Table<HygieneItem, "time_of_day" | "frequency" | "sort_order" | "is_active">;
      hygiene_checks: Table<HygieneCheck>;
      projects: Table<Project, "status">;
      build_sessions: Table<BuildSession>;
      nutrition_targets: Table<NutritionTarget>;
      meal_templates: Table<MealTemplate, "ingredients">;
      meals: Table<Meal>;
      wardrobe_items: Table<WardrobeItem, "weather" | "occasion" | "clean" | "is_active">;
      outfit_logs: Table<OutfitLog>;
    };
    Views: Record<never, never>;
    Functions: Record<never, never>;
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
};
