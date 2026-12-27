"use client";

import { useState } from "react";
import { SelectField } from "@/components/fields";
import {
  cardClass,
  primaryButtonClass,
  ghostButtonClass,
  secondaryButtonClass,
} from "@/components/ui-styles";
import type { WardrobeDay } from "@/features/wardrobe/data";
import { CATEGORIES, getLabel, OCCASIONS, WEATHERS } from "@/features/wardrobe/options";
import { shuffleOutfit, type Conditions, type Outfit } from "@/features/wardrobe/outfit";
import { Swatch } from "@/features/wardrobe/swatch";

type Props = {
  day: WardrobeDay;
  title: string;
  wearLabel: string;
  conditions: Conditions;
  onConditionsChange: (conditions: Conditions) => void;
  onWear: (outfit: Outfit) => void;
};

const OCCASION_FILTERS = [{ value: "any", label: "Any" }, ...OCCASIONS] as const;

export function OutfitPanel({ day, title, wearLabel, conditions, onConditionsChange, onWear }: Props) {
  const [suggestion, setSuggestion] = useState<Outfit | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  // An item may have been deleted or sent to the laundry since the shuffle.
  const isAvailable = (id: string | null) =>
    id === null || day.items.some((item) => item.id === id && item.clean);
  const proposal = suggestion && Object.values(suggestion).every(isAvailable) ? suggestion : null;
  const shown = proposal ?? day.outfit;

  function shuffle() {
    const result = shuffleOutfit({
      items: day.items,
      conditions,
      yesterday: day.previousOutfit,
      current: shown,
    });
    if ("outfit" in result) {
      setSuggestion(result.outfit);
      setMessage(null);
      return;
    }
    setSuggestion(null);
    setMessage(
      "missing" in result
        ? `Nothing clean matches for: ${result.missing
            .map((slot) => getLabel(CATEGORIES, slot).toLowerCase())
            .join(", ")}.`
        : "The only clean match is the outfit from the day before. Wash something or change the filters.",
    );
  }

  return (
    <section className={`${cardClass} grid gap-4`}>
      <h2 className="font-semibold">{proposal ? "Suggestion" : title}</h2>
      <ul className="grid grid-cols-2 gap-3">
        {CATEGORIES.map(({ value: slot, label }) => {
          const item = day.items.find(({ id }) => id === shown[slot]);
          return (
            <li key={slot} className="flex items-center gap-3">
              <Swatch category={slot} color={item?.color_hex ?? null} />
              <div className="min-w-0">
                <p className="text-xs text-muted">{label}</p>
                <p className="line-clamp-2 text-sm font-semibold wrap-anywhere">{item?.name ?? "Empty"}</p>
                {item && !proposal && (
                  <button
                    type="button"
                    onClick={() => onWear({ ...day.outfit, [slot]: null })}
                    aria-label={`Remove ${item.name}`}
                    className={`${ghostButtonClass} -my-2 -ml-3`}
                  >
                    Remove
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      {proposal ? (
        <div className="grid gap-2">
          <button
            type="button"
            onClick={() => {
              onWear(proposal);
              setSuggestion(null);
            }}
            className={primaryButtonClass}
          >
            {wearLabel}
          </button>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={shuffle} className={secondaryButtonClass}>
              Shuffle again
            </button>
            <button type="button" onClick={() => setSuggestion(null)} className={secondaryButtonClass}>
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <button type="button" onClick={shuffle} className={secondaryButtonClass}>
          Shuffle clean outfit
        </button>
      )}
      {message && (
        <p role="status" className="text-sm font-medium text-danger">
          {message}
        </p>
      )}

      <div>
        <div className="grid grid-cols-2 gap-3">
          <SelectField
            label="Weather"
            value={conditions.weather}
            options={WEATHERS}
            onChange={(weather) => onConditionsChange({ ...conditions, weather })}
          />
          <SelectField
            label="Occasion"
            value={conditions.occasion}
            options={OCCASION_FILTERS}
            onChange={(occasion) => onConditionsChange({ ...conditions, occasion })}
          />
        </div>
        <p className="mt-2 text-xs text-muted">Applies to the shuffle and your clothes list.</p>
      </div>
    </section>
  );
}
