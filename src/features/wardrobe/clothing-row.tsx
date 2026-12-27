"use client";

import { useState } from "react";
import { ConfirmButton } from "@/components/confirm-button";
import { Icon } from "@/components/icon";
import { TONES } from "@/components/tones";
import { buttonClass, ghostButtonClass, secondaryButtonClass } from "@/components/ui-styles";
import { ClothingForm } from "@/features/wardrobe/clothing-form";
import { getLabel, OCCASIONS, WEATHERS } from "@/features/wardrobe/options";
import type { Clothing } from "@/features/wardrobe/outfit";
import { Swatch } from "@/features/wardrobe/swatch";

type Props = {
  item: Clothing;
  items: readonly Clothing[];
  isWorn: boolean;
  wearLabel: string;
  isSaving: boolean;
  onWear: (item: Clothing) => void;
  onSetClean: (id: string, clean: boolean) => void;
  onSave: (item: Clothing) => Promise<boolean>;
  onDelete: (id: string) => Promise<boolean>;
};

export function ClothingRow({
  item,
  items,
  isWorn,
  wearLabel,
  isSaving,
  onWear,
  onSetClean,
  onSave,
  onDelete,
}: Props) {
  const [isEditing, setIsEditing] = useState(false);

  if (isEditing) {
    return (
      <li className="grid gap-2 p-4">
        <ClothingForm
          item={item}
          items={items}
          isSaving={isSaving}
          onSave={onSave}
          onClose={() => setIsEditing(false)}
        />
        <div>
          <ConfirmButton
            label="Delete item"
            confirmLabel="Delete, also from past outfits?"
            onConfirm={() => void onDelete(item.id)}
          />
        </div>
      </li>
    );
  }

  return (
    <li className="grid gap-3 p-4">
      <div className="flex items-center gap-3">
        <Swatch category={item.category} color={item.color_hex} />
        <div className="min-w-0 flex-1">
          <p className="font-semibold wrap-anywhere">{item.name}</p>
          <p className="text-sm text-secondary">
            {getLabel(WEATHERS, item.weather)}, {getLabel(OCCASIONS, item.occasion).toLowerCase()}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsEditing(true)}
          aria-label={`Edit ${item.name}`}
          className={`${ghostButtonClass} -mr-3`}
        >
          Edit
        </button>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {isWorn ? (
          <p
            className={`flex min-h-11 items-center justify-center rounded-xl text-sm font-semibold ${TONES.wardrobe.badge}`}
          >
            In outfit
          </p>
        ) : (
          <button
            type="button"
            disabled={!item.clean}
            onClick={() => onWear(item)}
            className={secondaryButtonClass}
          >
            {wearLabel}
          </button>
        )}
        <button
          type="button"
          role="switch"
          aria-checked={item.clean}
          aria-label={`${item.name} is clean`}
          onClick={() => onSetClean(item.id, !item.clean)}
          className={`${buttonClass} border font-semibold ${
            item.clean
              ? `border-protein/30 ${TONES.protein.badge}`
              : `border-dashed border-carbs/60 ${TONES.carbs.badge}`
          }`}
        >
          <Icon className="size-4">
            {item.clean ? (
              <path d="m5 12.5 4.5 4.5L19 7.5" />
            ) : (
              <path d="M5 3h14v18H5zM8 6.5h2M12 9a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9Z" />
            )}
          </Icon>
          {item.clean ? "Clean" : "In laundry"}
        </button>
      </div>
    </li>
  );
}
