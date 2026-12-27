import type { LoggedSession } from "@/features/education/data";
import { getRatio } from "@/lib/collections";

export function getBuildProgress(sessions: readonly Pick<LoggedSession, "minutes">[], target: number) {
  const minutes = sessions.reduce((sum, session) => sum + session.minutes, 0);
  return { minutes, target, progress: getRatio(minutes, target) };
}
