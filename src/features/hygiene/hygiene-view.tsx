"use client";

import { useState } from "react";
import { Badge } from "@/components/badge";
import { Checkbox } from "@/components/checkbox";
import { DaySwitch } from "@/components/day-switch";
import { cardClass, emptyClass, listClass, secondaryButtonClass, sectionTitleClass } from "@/components/ui-styles";
import { PageHeader } from "@/components/page-header";
import { ProgressBar } from "@/components/progress-bar";
import { RemoteStatus } from "@/components/remote-status";
import { countDone, getChecklist, type ChecklistEntry } from "@/features/hygiene/checklist";
import { ItemEditor } from "@/features/hygiene/item-editor";
import { useHygiene } from "@/features/hygiene/use-hygiene";
import { useSelectedDay } from "@/lib/use-selected-day";

const GROUPS = [
  { timeOfDay: "morning", title: "Morning" },
  { timeOfDay: "evening", title: "Evening" },
  { timeOfDay: "anytime", title: "Anytime" },
] as const;

export function HygieneView() {
  const { date } = useSelectedDay();
  const hygiene = useHygiene(date);
  const [isEditing, setIsEditing] = useState(false);
  const entries = hygiene.data && getChecklist(hygiene.data);

  return (
    <div className="grid max-w-xl gap-5">
      <PageHeader
        href="/hygiene"
        title="Hygiene"
        intro="The non-negotiables, checked off in seconds."
        action={<DaySwitch />}
      />
      <RemoteStatus sources={[hygiene]} />
      {hygiene.data && entries && (
        <>
          {isEditing ? (
            <ItemEditor
              items={hygiene.data.items}
              isSaving={hygiene.isSaving}
              onSave={hygiene.saveItem}
              onDelete={hygiene.deleteItem}
            />
          ) : (
            <Checklist entries={entries} onChange={hygiene.setDone} />
          )}
          <button type="button" onClick={() => setIsEditing(!isEditing)} className={secondaryButtonClass}>
            {isEditing ? "Done editing" : "Edit list"}
          </button>
        </>
      )}
    </div>
  );
}

type ChecklistProps = {
  entries: ChecklistEntry[];
  onChange: (itemId: string, isDone: boolean) => void;
};

function Checklist({ entries, onChange }: ChecklistProps) {
  if (entries.length === 0) {
    return <p className={emptyClass}>Nothing due. Add items with Edit list.</p>;
  }
  return (
    <>
      <div className={cardClass}>
        <p className="mb-3 flex items-baseline gap-1.5">
          <span className="text-3xl leading-none font-bold font-stretch-semi-condensed">{countDone(entries)}</span>
          <span className="text-sm text-secondary">of {entries.length} done</span>
        </p>
        <ProgressBar
          value={countDone(entries) / entries.length}
          label="Hygiene progress"
          tone="hygiene"
        />
      </div>
      {GROUPS.map(({ timeOfDay, title }) => (
        <ChecklistGroup
          key={timeOfDay}
          title={title}
          entries={entries.filter((entry) => entry.time_of_day === timeOfDay)}
          onChange={onChange}
        />
      ))}
    </>
  );
}

type GroupProps = ChecklistProps & { title: string };

function ChecklistGroup({ title, entries, onChange }: GroupProps) {
  if (entries.length === 0) return null;
  return (
    <fieldset>
      <legend className={`${sectionTitleClass} mb-2`}>{title}</legend>
      <ul className={`${listClass} overflow-hidden`}>
        {entries.map((entry) => (
          <li key={entry.id}>
            <label className="flex min-h-15 cursor-pointer items-center gap-4 px-4 py-2 transition-colors duration-150 hover:bg-nested active:bg-nested motion-reduce:transition-none">
              <Checkbox
                checked={entry.isDone}
                onChange={(isDone) => onChange(entry.id, isDone)}
                tone="hygiene"
              />
              <span
                className={`flex-1 font-medium wrap-anywhere transition-colors duration-150 ${
                  entry.isDone ? "text-muted line-through" : ""
                }`}
              >
                {entry.name}
              </span>
              {entry.frequency === "weekly" && <Badge tone="hygiene">Weekly</Badge>}
            </label>
          </li>
        ))}
      </ul>
    </fieldset>
  );
}
