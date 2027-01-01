import { estimateCostUsd } from "./cost";
import {
  attrBoolean,
  attrNumber,
  attrString,
  nanoToMs,
  spanDurationMs,
} from "./parse";
import type { SessionRecord, TraceSpan } from "./types";

function isoFromNano(nano: string): string {
  return new Date(nanoToMs(nano)).toISOString();
}

function unique(values: string[]): string[] {
  return [...new Set(values.filter(Boolean))];
}

export function buildSessions(spans: TraceSpan[]): SessionRecord[] {
  const byTrace = new Map<string, TraceSpan[]>();
  for (const span of spans) {
    const list = byTrace.get(span.traceId) ?? [];
    list.push(span);
    byTrace.set(span.traceId, list);
  }

  const sessions: SessionRecord[] = [];
  for (const [traceId, traceSpans] of byTrace) {
    const ordered = [...traceSpans].sort(
      (a, b) => nanoToMs(a.startTimeUnixNano) - nanoToMs(b.startTimeUnixNano),
    );
    const root =
      ordered.find((span) => !span.parentSpanId) ?? ordered[0];
    if (!root) continue;

    const sessionId =
      attrString(root, "session.id") ??
      ordered.map((span) => attrString(span, "session.id")).find(Boolean) ??
      traceId;

    const agents = unique(
      ordered
        .map((span) => attrString(span, "agent.name") ?? "")
        .filter((name) => name.length > 0),
    );
    const models = unique(
      ordered
        .map((span) => attrString(span, "gen_ai.request.model") ?? "")
        .filter((name) => name.length > 0),
    );

    const inputTokens = ordered.reduce(
      (sum, span) => sum + attrNumber(span, "gen_ai.usage.input_tokens"),
      0,
    );
    const outputTokens = ordered.reduce(
      (sum, span) => sum + attrNumber(span, "gen_ai.usage.output_tokens"),
      0,
    );
    const recordedCost = ordered.reduce(
      (sum, span) => sum + attrNumber(span, "gen_ai.usage.cost_usd"),
      0,
    );
    const model = models[0] ?? "harbor-pro";
    const costUsd =
      recordedCost > 0
        ? recordedCost
        : estimateCostUsd(model, inputTokens, outputTokens);

    const errorSpan = ordered.find(
      (span) => span.status.code === "STATUS_CODE_ERROR",
    );
    const evalSpan = [...ordered]
      .reverse()
      .find((span) => span.name === "eval.run");

    const startNano = ordered.reduce(
      (min, span) =>
        nanoToMs(span.startTimeUnixNano) < nanoToMs(min)
          ? span.startTimeUnixNano
          : min,
      ordered[0].startTimeUnixNano,
    );
    const endNano = ordered.reduce(
      (max, span) =>
        nanoToMs(span.endTimeUnixNano) > nanoToMs(max)
          ? span.endTimeUnixNano
          : max,
      ordered[0].endTimeUnixNano,
    );

    sessions.push({
      sessionId,
      traceId,
      startedAt: isoFromNano(startNano),
      endedAt: isoFromNano(endNano),
      durationMs: Math.max(0, nanoToMs(endNano) - nanoToMs(startNano)),
      agent: attrString(root, "agent.name") ?? agents[0] ?? "unknown",
      agents,
      model,
      status: errorSpan ? "error" : "ok",
      errorType: errorSpan
        ? attrString(errorSpan, "error.type") ?? "span_error"
        : undefined,
      errorMessage: errorSpan?.status.message,
      inputTokens,
      outputTokens,
      costUsd,
      toolCalls: ordered.filter((span) => span.name === "tool.call").length,
      handoffs: ordered.filter((span) => span.name === "agent.handoff").length,
      evalName: evalSpan ? attrString(evalSpan, "eval.name") : undefined,
      evalPassed: evalSpan ? attrBoolean(evalSpan, "eval.passed") : undefined,
      spans: ordered,
    });
  }

  return sessions.sort(
    (a, b) => Date.parse(b.startedAt) - Date.parse(a.startedAt),
  );
}

export function sessionDurationMs(session: SessionRecord): number {
  if (session.durationMs > 0) return session.durationMs;
  return session.spans.reduce(
    (max, span) => Math.max(max, spanDurationMs(span)),
    0,
  );
}
