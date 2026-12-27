"use client";

import { useState } from "react";
import { DaySwitch } from "@/components/day-switch";
import {
  cardClass,
  emptyClass,
  filterPillClass,
  listClass,
  secondaryButtonClass,
  sectionTitleClass,
} from "@/components/ui-styles";
import { PageHeader } from "@/components/page-header";
import { RemoteStatus } from "@/components/remote-status";
import { ClothingForm } from "@/features/wardrobe/clothing-form";
import { ClothingRow } from "@/features/wardrobe/clothing-row";
import { CATEGORIES } from "@/features/wardrobe/options";
import { matchesConditions, type Conditions } from "@/features/wardrobe/outfit";
import { OutfitPanel } from "@/features/wardrobe/outfit-panel";
import { useWardrobe } from "@/features/wardrobe/use-wardrobe";
import { useSelectedDay } from "@/lib/use-selected-day";
import type { WardrobeCategory } from "@/types/database";

const CATEGORY_FILTERS = [{ value: "any", label: "All" }, ...CATEGORIES] as const;

export function WardrobeView() {
  const { date, isYesterday } = useSelectedDay();
  const wardrobe = useWardrobe(date);
  const [conditions, setConditions] = useState<Conditions>({ weather: "all", occasion: "any" });
  const [category, setCategory] = useState<WardrobeCategory | "any">("any");
  const [isCleanOnly, setIsCleanOnly] = useState(false);
  const [isAdding, setIsAdding] = useState(false);

  const day = wardrobe.data;
  const wearLabel = isYesterday ? "Wore it yesterday" : "Wear today";
  const visibleItems =
    day?.items.filter(
      (item) =>
        matchesConditions(item, conditions) &&
        (category === "any" || item.category === category) &&
        (!isCleanOnly || item.clean),
    ) ?? [];

  return (
    <div className="grid gap-5">
      <PageHeader href="/wardrobe" title="Wardrobe" intro="Decide once, get dressed, move on." action={<DaySwitch />} />
      <RemoteStatus sources={[wardrobe]} />
      {day && (
        <div className="grid items-start gap-5 lg:grid-cols-2">
          <OutfitPanel
            key={date}
            day={day}
            title={isYesterday ? "Yesterday's outfit" : "Today's outfit"}
            wearLabel={wearLabel}
            conditions={conditions}
            onConditionsChange={setConditions}
            onWear={wardrobe.wear}
          />

          <section className="grid gap-3">
            <h2 className={sectionTitleClass}>
              Clothes ({visibleItems.length} of {day.items.length})
            </h2>
            <fieldset className="flex flex-wrap gap-2">
              <legend className="sr-only">Filter clothes</legend>
              {CATEGORY_FILTERS.map(({ value, label }) => (
                <label key={value} className={filterPillClass}>
                  <input
                    type="radio"
                    name="category-filter"
                    checked={category === value}
                    onChange={() => setCategory(value)}
                    className="sr-only"
                  />
                  {label}
                </label>
              ))}
              <label className={filterPillClass}>
                <input
                  type="checkbox"
                  checked={isCleanOnly}
                  onChange={(event) => setIsCleanOnly(event.target.checked)}
                  className="sr-only"
                />
                Clean only
              </label>
            </fieldset>

            {isAdding ? (
              <div className={cardClass}>
                <h3 className="mb-3 font-semibold">Add clothing</h3>
                <ClothingForm
                  items={day.items}
                  isSaving={wardrobe.isSaving}
                  onSave={wardrobe.saveItem}
                  onClose={() => setIsAdding(false)}
                />
              </div>
            ) : (
              <button type="button" onClick={() => setIsAdding(true)} className={secondaryButtonClass}>
                Add clothing
              </button>
            )}

            {visibleItems.length > 0 ? (
              <ul className={listClass}>
                {visibleItems.map((item) => (
                  <ClothingRow
                    key={item.id}
                    item={item}
                    items={day.items}
                    isWorn={day.outfit[item.category] === item.id}
                    wearLabel={wearLabel}
                    isSaving={wardrobe.isSaving}
                    onWear={(chosen) => wardrobe.wear({ ...day.outfit, [chosen.category]: chosen.id })}
                    onSetClean={wardrobe.setClean}
                    onSave={wardrobe.saveItem}
                    onDelete={wardrobe.deleteItem}
                  />
                ))}
              </ul>
            ) : (
              <p className={emptyClass}>
                {day.items.length === 0 ? "No clothes yet. Add your first item." : "Nothing matches these filters."}
              </p>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
