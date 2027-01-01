export type SpanKind = "INTERNAL" | "SERVER" | "CLIENT";

export type StatusCode =
  | "STATUS_CODE_UNSET"
  | "STATUS_CODE_OK"
  | "STATUS_CODE_ERROR";

export type AttrValue = string | number | boolean;

export interface TraceSpan {
  traceId: string;
  spanId: string;
  parentSpanId: string | null;
  name: string;
  kind: SpanKind;
  startTimeUnixNano: string;
  endTimeUnixNano: string;
  status: { code: StatusCode; message?: string };
  attributes: Record<string, AttrValue>;
}

export interface SessionRecord {
  sessionId: string;
  traceId: string;
  startedAt: string;
  endedAt: string;
  durationMs: number;
  agent: string;
  agents: string[];
  model: string;
  status: "ok" | "error";
  errorType?: string;
  errorMessage?: string;
  inputTokens: number;
  outputTokens: number;
  costUsd: number;
  toolCalls: number;
  handoffs: number;
  evalName?: string;
  evalPassed?: boolean;
  spans: TraceSpan[];
}

export interface DashboardFilters {
  agent: string;
  status: "all" | "ok" | "error";
  model: string;
  query: string;
  from: string;
  to: string;
}

export interface LatencyPoint {
  date: string;
  p50: number;
  p95: number;
  sessions: number;
}

export interface CostPoint {
  date: string;
  costUsd: number;
}

export interface NamedCount {
  name: string;
  count: number;
}

export interface ToolStat {
  name: string;
  calls: number;
  failures: number;
  p50: number;
  p95: number;
}

export interface HandoffStat {
  from: string;
  to: string;
  count: number;
}

export interface AgentStat {
  name: string;
  sessions: number;
  failures: number;
  evalPassRate: number | null;
  p95: number;
  costUsd: number;
}

export interface DashboardSummary {
  sessionCount: number;
  failureCount: number;
  failureRate: number;
  toolCalls: number;
  handoffs: number;
  inputTokens: number;
  outputTokens: number;
  costUsd: number;
  p50: number;
  p95: number;
  evalCount: number;
  evalPassRate: number | null;
  latencyByDay: LatencyPoint[];
  costByDay: CostPoint[];
  failuresByType: NamedCount[];
  tools: ToolStat[];
  handoffPairs: HandoffStat[];
  agents: AgentStat[];
}

export interface WaterfallRow {
  span: TraceSpan;
  depth: number;
  offsetPct: number;
  widthPct: number;
  durationMs: number;
}
