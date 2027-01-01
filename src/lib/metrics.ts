import { attrString, spanDurationMs } from "./parse";
import type {
  AgentStat,
  CostPoint,
  DashboardSummary,
  HandoffStat,
  LatencyPoint,
  NamedCount,
  SessionRecord,
  ToolStat,
} from "./types";

export function percentile(values: number[], p: number): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const rank = Math.min(
    sorted.length - 1,
    Math.max(0, Math.ceil((p / 100) * sorted.length) - 1),
  );
  return sorted[rank] ?? 0;
}

function dayKey(iso: string): string {
  return iso.slice(0, 10);
}

function increment(map: Map<string, number>, key: string, amount = 1): void {
  map.set(key, (map.get(key) ?? 0) + amount);
}

export function summarize(sessions: SessionRecord[]): DashboardSummary {
  const durations = sessions.map((session) => session.durationMs);
  const evals = sessions.filter((session) => session.evalPassed !== undefined);
  const evalPasses = evals.filter((session) => session.evalPassed).length;

  const latencyBuckets = new Map<string, number[]>();
  const costBuckets = new Map<string, number>();
  const failureTypes = new Map<string, number>();
  const toolDurations = new Map<string, number[]>();
  const toolFailures = new Map<string, number>();
  const handoffs = new Map<string, number>();
  const agentSessions = new Map<string, SessionRecord[]>();

  for (const session of sessions) {
    const day = dayKey(session.startedAt);
    const dayDurations = latencyBuckets.get(day) ?? [];
    dayDurations.push(session.durationMs);
    latencyBuckets.set(day, dayDurations);
    costBuckets.set(day, (costBuckets.get(day) ?? 0) + session.costUsd);

    if (session.status === "error") {
      increment(failureTypes, session.errorType ?? "span_error");
    }

    const agentList = agentSessions.get(session.agent) ?? [];
    agentList.push(session);
    agentSessions.set(session.agent, agentList);

    for (const span of session.spans) {
      if (span.name === "tool.call") {
        const tool = attrString(span, "tool.name") ?? "unknown";
        const list = toolDurations.get(tool) ?? [];
        list.push(spanDurationMs(span));
        toolDurations.set(tool, list);
        if (span.status.code === "STATUS_CODE_ERROR") {
          increment(toolFailures, tool);
        }
      }
      if (span.name === "agent.handoff") {
        const from = attrString(span, "handoff.from") ?? "unknown";
        const to = attrString(span, "handoff.to") ?? "unknown";
        increment(handoffs, `${from}→${to}`);
      }
    }
  }

  const latencyByDay: LatencyPoint[] = [...latencyBuckets.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, values]) => ({
      date,
      p50: percentile(values, 50),
      p95: percentile(values, 95),
      sessions: values.length,
    }));

  const costByDay: CostPoint[] = [...costBuckets.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, costUsd]) => ({ date, costUsd }));

  const failuresByType: NamedCount[] = [...failureTypes.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([name, count]) => ({ name, count }));

  const tools: ToolStat[] = [...toolDurations.entries()]
    .map(([name, values]) => ({
      name,
      calls: values.length,
      failures: toolFailures.get(name) ?? 0,
      p50: percentile(values, 50),
      p95: percentile(values, 95),
    }))
    .sort((a, b) => b.calls - a.calls);

  const handoffPairs: HandoffStat[] = [...handoffs.entries()]
    .map(([key, count]) => {
      const [from, to] = key.split("→");
      return { from: from ?? "unknown", to: to ?? "unknown", count };
    })
    .sort((a, b) => b.count - a.count);

  const agents: AgentStat[] = [...agentSessions.entries()]
    .map(([name, list]) => {
      const agentEvals = list.filter((session) => session.evalPassed !== undefined);
      const passed = agentEvals.filter((session) => session.evalPassed).length;
      return {
        name,
        sessions: list.length,
        failures: list.filter((session) => session.status === "error").length,
        evalPassRate: agentEvals.length ? passed / agentEvals.length : null,
        p95: percentile(
          list.map((session) => session.durationMs),
          95,
        ),
        costUsd: list.reduce((sum, session) => sum + session.costUsd, 0),
      };
    })
    .sort((a, b) => b.sessions - a.sessions);

  return {
    sessionCount: sessions.length,
    failureCount: sessions.filter((session) => session.status === "error").length,
    failureRate: sessions.length
      ? sessions.filter((session) => session.status === "error").length /
        sessions.length
      : 0,
    toolCalls: sessions.reduce((sum, session) => sum + session.toolCalls, 0),
    handoffs: sessions.reduce((sum, session) => sum + session.handoffs, 0),
    inputTokens: sessions.reduce((sum, session) => sum + session.inputTokens, 0),
    outputTokens: sessions.reduce((sum, session) => sum + session.outputTokens, 0),
    costUsd: sessions.reduce((sum, session) => sum + session.costUsd, 0),
    p50: percentile(durations, 50),
    p95: percentile(durations, 95),
    evalCount: evals.length,
    evalPassRate: evals.length ? evalPasses / evals.length : null,
    latencyByDay,
    costByDay,
    failuresByType,
    tools,
    handoffPairs,
    agents,
  };
}
