import { applyFilters, parseFilters, uniqueSorted } from "./filters";
import { loadTraces } from "./load";
import { summarize } from "./metrics";
import type { DashboardFilters, SessionRecord } from "./types";

export interface DashboardData {
  filters: DashboardFilters;
  sessions: SessionRecord[];
  allSessions: SessionRecord[];
  summary: ReturnType<typeof summarize>;
  agents: string[];
  models: string[];
  skipped: number;
}

export function getDashboardData(
  params: Record<string, string | string[] | undefined>,
): DashboardData {
  const loaded = loadTraces();
  const filters = parseFilters(params);
  const sessions = applyFilters(loaded.sessions, filters);
  return {
    filters,
    sessions,
    allSessions: loaded.sessions,
    summary: summarize(sessions),
    agents: uniqueSorted(loaded.sessions.flatMap((session) => session.agents)),
    models: uniqueSorted(loaded.sessions.map((session) => session.model)),
    skipped: loaded.skipped,
  };
}
