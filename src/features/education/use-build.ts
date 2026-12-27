"use client";

import {
  addProject,
  addSession,
  deleteSession,
  loadBuildDay,
  updateProject,
  type LoggedSession,
  type NewProject,
  type ProjectChange,
} from "@/features/education/data";
import { removeById, upsertById } from "@/lib/collections";
import { useRemoteData } from "@/lib/use-remote-data";

export function useBuild(date: string | null) {
  const { save, ...remote } = useRemoteData(date, loadBuildDay);

  return {
    ...remote,
    addProject: (project: NewProject) =>
      save(() => addProject(project), {
        update: (day) => ({
          ...day,
          projects: upsertById(day.projects, { ...project, status: "active" as const }),
        }),
        canRetry: false,
      }),
    async addSession(session: LoggedSession) {
      if (!date) return false;
      return save(() => addSession(date, session), {
        update: (day) => ({ ...day, sessions: upsertById(day.sessions, session) }),
        canRetry: false,
      });
    },
    deleteSession: (id: string) =>
      save(() => deleteSession(id), {
        update: (day) => ({ ...day, sessions: removeById(day.sessions, id) }),
      }),
    updateProject: (id: string, change: ProjectChange) =>
      save(() => updateProject(id, change), {
        update: (day) => ({
          ...day,
          projects: day.projects.map((project) =>
            project.id === id ? { ...project, ...change } : project,
          ),
        }),
      }),
  };
}
