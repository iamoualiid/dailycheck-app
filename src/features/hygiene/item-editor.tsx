"use client";

import { useState } from "react";
import { ConfirmButton } from "@/components/confirm-button";
import { cardClass, listClass, secondaryButtonClass, sectionTitleClass } from "@/components/ui-styles";
import type { ManagedItem } from "@/features/hygiene/checklist";
import { ItemForm } from "@/features/hygiene/item-form";

type Props = {
  items: ManagedItem[];
  isSaving: boolean;
  onSave: (item: ManagedItem, options?: { canRetry?: boolean }) => Promise<boolean>;
  onDelete: (id: string) => Promise<boolean>;
};



export function ItemEditor({ items, isSaving, onSave, onDelete }: Props) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const active = items.filter((item) => item.is_active);
  const archived = items.filter((item) => !item.is_active);
  const setActive = (item: ManagedItem, isActive: boolean) =>
    void onSave({ ...item, is_active: isActive }, { canRetry: true });

  return (
    <div className="grid gap-5">
      <section className={cardClass}>
        <h2 className="mb-3 font-semibold">Add an item</h2>
        <ItemForm items={items} isSaving={isSaving} onSave={onSave} />
      </section>

      {active.length > 0 && (
        <ul className={listClass}>
          {active.map((item) => (
            <li key={item.id} className="p-4">
              {editingId === item.id ? (
                <ItemForm
                  item={item}
                  items={items}
                  isSaving={isSaving}
                  onSave={onSave}
                  onClose={() => setEditingId(null)}
                />
              ) : (
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-medium wrap-anywhere">{item.name}</p>
                    <p className="text-sm text-secondary capitalize">
                      {item.time_of_day}, {item.frequency}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <button type="button" onClick={() => setEditingId(item.id)} className={secondaryButtonClass}>
                      Edit
                    </button>
                    <button type="button" onClick={() => setActive(item, false)} className={secondaryButtonClass}>
                      Archive
                    </button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      {archived.length > 0 && (
        <section>
          <h2 className={`${sectionTitleClass} mb-2`}>Archived</h2>
          <ul className={listClass}>
            {archived.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-2 px-4 py-2">
                <span className="min-w-0 wrap-anywhere text-secondary">{item.name}</span>
                <div className="flex shrink-0 gap-2">
                  <button type="button" onClick={() => setActive(item, true)} className={secondaryButtonClass}>
                    Restore
                  </button>
                  <ConfirmButton
                    label="Delete"
                    confirmLabel="Delete with history?"
                    onConfirm={() => void onDelete(item.id)}
                  />
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
