"use client";

import { useState } from "react";
import { DaySwitch } from "@/components/day-switch";
import {
  cardClass,
  dangerButtonClass,
  emptyClass,
  listClass,
  secondaryButtonClass,
  sectionTitleClass,
} from "@/components/ui-styles";
import { PageHeader } from "@/components/page-header";
import { ProgressBar } from "@/components/progress-bar";
import { RemoteStatus } from "@/components/remote-status";
import { BuildTargetsForm } from "@/features/day-plan/target-forms";
import { useDayPlan } from "@/features/day-plan/use-day-plan";
import { getBuildProgress } from "@/features/education/progress";
import { ProjectCard } from "@/features/education/project-card";
import { ProjectForm } from "@/features/education/project-form";
import { SessionForm } from "@/features/education/session-form";
import { useBuild } from "@/features/education/use-build";
import { useSelectedDay } from "@/lib/use-selected-day";

export function BuildView() {
  const { date, isYesterday } = useSelectedDay();
  const plan = useDayPlan(date);
  const build = useBuild(date);
  const { data, isSaving } = build;

  const activeProjects = data?.projects.filter(({ status }) => status === "active") ?? [];
  const otherProjects = data?.projects.filter(({ status }) => status !== "active") ?? [];

  return (
    <div className="grid gap-5">
      <PageHeader
        href="/build"
        title="Build"
        intro="Time spent on your own projects."
        action={<DaySwitch />}
      />
      <RemoteStatus sources={[build, plan]} />

      {data && plan.data && plan.dayType && (
        <>
          <DayProgress
            {...getBuildProgress(data.sessions, plan.data.buildMinutes[plan.dayType])}
            plan={plan}
          />
          <div className="grid items-start gap-5 lg:grid-cols-2">
            <div className="grid gap-5">
              <SessionForm
                projects={activeProjects}
                isSaving={isSaving}
                onAdd={build.addSession}
              />

              {data.sessions.length > 0 && (
                <section>
                  <h2 className={`${sectionTitleClass} mb-2`}>
                    {isYesterday ? "Logged yesterday" : "Logged today"}
                  </h2>
                  <ul className={listClass}>
                    {data.sessions.map((session) => {
                      const project = data.projects.find(({ id }) => id === session.project_id);
                      return (
                        <li key={session.id} className="flex items-center justify-between gap-3 py-2 pr-2 pl-4">
                          <div className="min-w-0">
                            <p className="font-medium wrap-anywhere">
                              {session.minutes} min{project && `, ${project.name}`}
                            </p>
                            {session.outcome && (
                              <p className="text-sm wrap-anywhere text-secondary">{session.outcome}</p>
                            )}
                          </div>
                          <button
                            type="button"
                            disabled={isSaving}
                            onClick={() => void build.deleteSession(session.id)}
                            className={dangerButtonClass}
                          >
                            Delete
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              )}
            </div>

            <section className="grid gap-3">
              <h2 className={sectionTitleClass}>Projects</h2>
              {activeProjects.length === 0 && (
                <p className={emptyClass}>No active project. Add one to start logging against it.</p>
              )}
              {activeProjects.length > 0 && (
                <ul className="grid gap-3">
                  {activeProjects.map((project) => (
                    <ProjectCard
                      key={project.id}
                      project={project}
                      isSaving={isSaving}
                      onUpdate={build.updateProject}
                    />
                  ))}
                </ul>
              )}
              <ProjectForm
                projects={data.projects}
                isSaving={isSaving}
                onAdd={build.addProject}
              />
              {otherProjects.length > 0 && (
                <details>
                  <summary className="min-h-11 cursor-pointer rounded-xl py-3 text-sm font-semibold text-secondary">
                    Paused and done ({otherProjects.length})
                  </summary>
                  <ul className={listClass}>
                    {otherProjects.map(({ id, name, status }) => (
                      <li key={id} className="flex items-center justify-between gap-3 py-2 pr-2 pl-4">
                        <span className="min-w-0 wrap-anywhere">
                          {name} <span className="text-sm text-secondary">({status})</span>
                        </span>
                        <button
                          type="button"
                          disabled={isSaving}
                          onClick={() => void build.updateProject(id, { status: "active" })}
                          className={secondaryButtonClass}
                        >
                          Reactivate
                        </button>
                      </li>
                    ))}
                  </ul>
                </details>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}

type DayProgressProps = ReturnType<typeof getBuildProgress> & { plan: ReturnType<typeof useDayPlan> };

function DayProgress({ minutes, target, progress, plan }: DayProgressProps) {
  const [isEditing, setIsEditing] = useState(false);

  return (
    <section aria-label="Progress" className={cardClass}>
      <div className="mb-3 flex min-h-11 items-center justify-between gap-3">
        <p className="flex items-baseline gap-1.5">
          <span className="text-3xl leading-none font-bold font-stretch-semi-condensed">{minutes}</span>
          <span className="text-sm text-secondary">of {target} min</span>
        </p>
        {!isEditing && (
          <button type="button" onClick={() => setIsEditing(true)} className={secondaryButtonClass}>
            Edit targets
          </button>
        )}
      </div>
      <ProgressBar value={progress} label="Build progress" tone="build" />
      {isEditing && (
        <div className="mt-4 border-t border-line pt-4">
          <BuildTargetsForm plan={plan} onClose={() => setIsEditing(false)} />
        </div>
      )}
    </section>
  );
}
