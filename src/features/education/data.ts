import { requireBrowserClient } from "@/lib/supabase/client";
import type { BuildSession, Project } from "@/types/database";

export type BuildProject = Pick<Project, "id" | "name" | "status" | "next_action">;
export type LoggedSession = Pick<BuildSession, "id" | "project_id" | "minutes" | "outcome">;
export type BuildDay = {
  projects: BuildProject[];
  sessions: LoggedSession[];
  /** The latest day before this one with a session. */
  previousSessionDate: string | null;
};

export type NewProject = Pick<Project, "id" | "name" | "next_action">;
export type ProjectChange = Partial<Pick<Project, "status" | "next_action">>;

export async function loadBuildDay(date: string): Promise<BuildDay> {
  const supabase = requireBrowserClient();
  const [projects, sessions, previous] = await Promise.all([
    supabase.from("projects").select("id, name, status, next_action").order("created_at"),
    supabase
      .from("build_sessions")
      .select("id, project_id, minutes, outcome")
      .eq("session_date", date)
      .order("created_at"),
    supabase
      .from("build_sessions")
      .select("session_date")
      .lt("session_date", date)
      .order("session_date", { ascending: false })
      .limit(1),
  ]);
  if (projects.error) throw projects.error;
  if (sessions.error) throw sessions.error;
  if (previous.error) throw previous.error;
  return {
    projects: projects.data,
    sessions: sessions.data,
    previousSessionDate: previous.data[0]?.session_date ?? null,
  };
}

export async function addSession(date: string, session: LoggedSession): Promise<void> {
  const { error } = await requireBrowserClient()
    .from("build_sessions")
    .upsert({ ...session, session_date: date });
  if (error) throw error;
}

export async function deleteSession(id: string): Promise<void> {
  const { error } = await requireBrowserClient().from("build_sessions").delete().eq("id", id);
  if (error) throw error;
}

export async function addProject(project: NewProject): Promise<void> {
  const { error } = await requireBrowserClient().from("projects").upsert(project);
  if (error) throw error;
}

export async function updateProject(id: string, change: ProjectChange): Promise<void> {
  const { error } = await requireBrowserClient().from("projects").update(change).eq("id", id);
  if (error) throw error;
}
