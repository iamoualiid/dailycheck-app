"use client";

import { useState } from "react";
import { cardClass, secondaryButtonClass } from "@/components/ui-styles";
import { PageHeader } from "@/components/page-header";
import { RemoteStatus } from "@/components/remote-status";
import type { DayPlan } from "@/features/day-plan/data";
import { DAY_TYPES } from "@/features/day-plan/day-types";
import { BuildTargetsForm, NutritionTargetsForm } from "@/features/day-plan/target-forms";
import { useDayPlan } from "@/features/day-plan/use-day-plan";
import { WeekPlanForm, WEEKDAYS } from "@/features/day-plan/week-plan-form";
import { BackupPanel } from "@/features/settings/backup-panel";
import { AboutForm, ScheduleForm, TONES } from "@/features/settings/profile-forms";
import { isSupabaseConfigured } from "@/lib/env";
import { useToday } from "@/lib/use-now";

type SectionId = "about" | "schedule" | "week" | "build" | "food";

export function SettingsView() {
  const plan = useDayPlan(useToday());
  const { data } = plan;
  const [openSection, setOpenSection] = useState<SectionId | null>(null);
  const close = () => setOpenSection(null);

  function renderForm(id: SectionId, { profile, weekPlan }: DayPlan) {
    const saving = { isSaving: plan.isSaving, onClose: close };
    switch (id) {
      case "about":
        return <AboutForm profile={profile} onSave={plan.saveProfile} {...saving} />;
      case "schedule":
        return <ScheduleForm profile={profile} onSave={plan.saveProfile} {...saving} />;
      case "week":
        return <WeekPlanForm weekPlan={weekPlan} onSave={plan.saveWeekPlan} {...saving} />;
      case "build":
        return <BuildTargetsForm plan={plan} onClose={close} />;
      case "food":
        return <NutritionTargetsForm plan={plan} onClose={close} />;
    }
  }

  return (
    <div className="grid gap-5">
      <PageHeader href="/settings" title="Settings" intro="Your name, schedule and targets. Today adapts to them." />
      <RemoteStatus sources={[plan]} />
      {data && isSupabaseConfigured && (
        <div className="grid items-start gap-3 lg:grid-cols-2 lg:gap-5">
          {getSections(data).map(({ id, title, lines }) => (
            <section key={id} className={cardClass}>
              <div className="flex min-h-11 items-center justify-between gap-3">
                <h2 className="font-semibold">{title}</h2>
                {openSection !== id && (
                  <button
                    type="button"
                    aria-label={`Edit ${title.toLowerCase()}`}
                    onClick={() => setOpenSection(id)}
                    className={secondaryButtonClass}
                  >
                    Edit
                  </button>
                )}
              </div>
              {openSection === id ? (
                <div className="mt-3 border-t border-line pt-4">{renderForm(id, data)}</div>
              ) : (
                <div className="mt-1 grid gap-1">
                  {lines.map((line) => (
                    <p key={line} className="text-sm wrap-anywhere text-secondary">
                      {line}
                    </p>
                  ))}
                </div>
              )}
            </section>
          ))}
          <BackupPanel />
        </div>
      )}
    </div>
  );
}

/** What each section shows while closed. */
function getSections({ profile, weekPlan, buildMinutes, nutrition }: DayPlan) {
  const tone = TONES.find(({ value }) => value === profile.assistant_tone)?.label;
  const daysOf = (dayType: (typeof weekPlan)[number]) =>
    WEEKDAYS.filter(({ index }) => weekPlan[index] === dayType).map(({ label }) => label.slice(0, 3));
  const perKg = (nutrition.rest.protein_g / profile.weight_kg).toFixed(1);

  const sections: { id: SectionId; title: string; lines: string[] }[] = [
    {
      id: "about",
      title: "About you",
      lines: [
        `Name: ${profile.display_name || "not set"}`,
        `${profile.city}, ${profile.weight_kg} kg`,
        `${tone} assistant`,
      ],
    },
    {
      id: "schedule",
      title: "Schedule",
      lines: [
        `Up at ${profile.wake_time}`,
        `Work ${profile.work_start} to ${profile.work_end}, Monday to Friday`,
        `Evening from ${profile.evening_start}`,
      ],
    },
    {
      id: "week",
      title: "Week plan",
      lines: DAY_TYPES.flatMap(({ value, label }) => {
        const days = daysOf(value);
        return days.length > 0 ? `${label}: ${days.join(", ")}` : [];
      }),
    },
    {
      id: "build",
      title: "Build targets",
      lines: DAY_TYPES.map(({ value, label }) => `${label}: ${buildMinutes[value]} min`),
    },
    {
      id: "food",
      title: "Protein and carb targets",
      lines: [
        ...DAY_TYPES.map(
          ({ value, label }) =>
            `${label}: ${nutrition[value].protein_g} g protein, ${nutrition[value].carbs_g} g carbs`,
        ),
        `Rest day protein is ${perKg} g per kg of body weight.`,
      ],
    },
  ];
  return sections;
}
