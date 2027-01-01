import type { DashboardFilters, SessionRecord } from "./types";

export const EMPTY_FILTERS: DashboardFilters = {
  agent: "",
  status: "all",
  model: "",
  query: "",
  from: "",
  to: "",
};

function firstValue(
  value: string | string[] | undefined,
): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export function parseFilters(
  params: Record<string, string | string[] | undefined>,
): DashboardFilters {
  const statusRaw = firstValue(params.status);
  const status =
    statusRaw === "ok" || statusRaw === "error" ? statusRaw : "all";
  return {
    agent: firstValue(params.agent).trim(),
    status,
    model: firstValue(params.model).trim(),
    query: firstValue(params.q).trim(),
    from: firstValue(params.from).trim(),
    to: firstValue(params.to).trim(),
  };
}

export function filtersToQuery(filters: DashboardFilters): string {
  const params = new URLSearchParams();
  if (filters.agent) params.set("agent", filters.agent);
  if (filters.status !== "all") params.set("status", filters.status);
  if (filters.model) params.set("model", filters.model);
  if (filters.query) params.set("q", filters.query);
  if (filters.from) params.set("from", filters.from);
  if (filters.to) params.set("to", filters.to);
  const encoded = params.toString();
  return encoded ? `?${encoded}` : "";
}

function dayStart(isoDate: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return null;
  const value = Date.parse(`${isoDate}T00:00:00.000Z`);
  return Number.isNaN(value) ? null : value;
}

function dayEnd(isoDate: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return null;
  const value = Date.parse(`${isoDate}T23:59:59.999Z`);
  return Number.isNaN(value) ? null : value;
}

export function applyFilters(
  sessions: SessionRecord[],
  filters: DashboardFilters,
): SessionRecord[] {
  const from = filters.from ? dayStart(filters.from) : null;
  const to = filters.to ? dayEnd(filters.to) : null;
  const query = filters.query.toLowerCase();

  return sessions.filter((session) => {
    if (filters.agent && !session.agents.includes(filters.agent) && session.agent !== filters.agent) {
      return false;
    }
    if (filters.status !== "all" && session.status !== filters.status) {
      return false;
    }
    if (filters.model && session.model !== filters.model) {
      return false;
    }
    const started = Date.parse(session.startedAt);
    if (from !== null && started < from) return false;
    if (to !== null && started > to) return false;
    if (query) {
      const haystack = [
        session.sessionId,
        session.traceId,
        session.agent,
        session.model,
        session.errorType ?? "",
        session.errorMessage ?? "",
        ...session.agents,
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });
}

export function uniqueSorted(values: string[]): string[] {
  return [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b));
}
