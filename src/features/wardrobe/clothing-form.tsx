"use client";

import { useState, type FormEvent } from "react";
import { Checkbox } from "@/components/checkbox";
import { getNameError, SelectField, TextField } from "@/components/fields";
import { primaryButtonClass, secondaryButtonClass } from "@/components/ui-styles";
import { CATEGORIES, COLORS, OCCASIONS, WEATHERS, type Color } from "@/features/wardrobe/options";
import type { Clothing } from "@/features/wardrobe/outfit";
import { useDraftId } from "@/lib/use-draft-id";
import type { Occasion, WardrobeCategory, Weather } from "@/types/database";

type Props = {
  /** Leave out to add a new item. */
  item?: Clothing;
  items: readonly Clothing[];
  isSaving: boolean;
  onSave: (item: Clothing) => Promise<boolean>;
  onClose: () => void;
};

export function ClothingForm({ item, items, isSaving, onSave, onClose }: Props) {
  const [name, setName] = useState(item?.name ?? "");
  const [category, setCategory] = useState<WardrobeCategory>(item?.category ?? "top");
  const [color, setColor] = useState<Color>(
    item ? { name: item.color_name, hex: item.color_hex } : COLORS[0],
  );
  const [weather, setWeather] = useState<Weather>(item?.weather ?? "all");
  const [occasion, setOccasion] = useState<Occasion>(item?.occasion ?? "casual");
  const [clean, setClean] = useState(item?.clean ?? true);
  const draftId = useDraftId();
  const nameError = getNameError({ name, existing: items, ownId: item?.id ?? draftId.current });

  // Keep a color that isn't in the palette, such as one set in Supabase.
  const isCustomColor = item && !COLORS.some(({ hex }) => hex === item.color_hex);
  const palette = isCustomColor ? [{ name: item.color_name, hex: item.color_hex }, ...COLORS] : COLORS;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!name.trim() || nameError) return;
    const isSaved = await onSave({
      id: item?.id ?? draftId.ensure(),
      name: name.trim(),
      category,
      color_name: color.name,
      color_hex: color.hex,
      weather,
      occasion,
      clean,
    });
    if (isSaved) onClose();
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4">
      <TextField
        label="Name"
        value={name}
        onChange={setName}
        placeholder="Grey hoodie"
        required
        error={nameError}
      />
      <SelectField label="Category" value={category} options={CATEGORIES} onChange={setCategory} />
      <fieldset>
        <legend className="text-sm font-medium">Color: {color.name}</legend>
        <div className="mt-1.5 grid grid-cols-6 gap-2 sm:grid-cols-9">
          {palette.map(({ name: colorName, hex }) => (
            <label
              key={hex}
              className="focus-ring-within relative grid min-h-11 cursor-pointer place-items-center rounded-xl border-2 border-transparent transition-all duration-150 active:scale-[0.98] has-checked:border-ink motion-reduce:transition-none"
            >
              <input
                type="radio"
                name="color"
                aria-label={colorName}
                checked={color.hex === hex}
                onChange={() => setColor({ name: colorName, hex })}
                className="sr-only"
              />
              <span className="size-8 rounded-lg ring-1 ring-white/35 ring-inset" style={{ backgroundColor: hex }} />
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid grid-cols-2 gap-3">
        <SelectField label="Weather" value={weather} options={WEATHERS} onChange={setWeather} />
        <SelectField label="Occasion" value={occasion} options={OCCASIONS} onChange={setOccasion} />
      </div>
      <label className="flex min-h-11 cursor-pointer items-center gap-3 font-medium">
        <Checkbox checked={clean} onChange={setClean} tone="wardrobe" />
        Clean
      </label>
      <div className="flex gap-2">
        <button type="submit" disabled={isSaving || nameError !== null} className={primaryButtonClass}>
          {item ? "Save" : "Add item"}
        </button>
        <button type="button" onClick={onClose} className={secondaryButtonClass}>
          Cancel
        </button>
      </div>
    </form>
  );
}
