import { nanoToMs, spanDurationMs } from "./parse";
import type { TraceSpan, WaterfallRow } from "./types";

export function layoutWaterfall(spans: TraceSpan[]): WaterfallRow[] {
  if (spans.length === 0) return [];

  const byId = new Map(spans.map((span) => [span.spanId, span]));
  const depthOf = (span: TraceSpan): number => {
    let depth = 0;
    let current = span.parentSpanId;
    const seen = new Set<string>();
    while (current && byId.has(current) && !seen.has(current)) {
      seen.add(current);
      depth += 1;
      current = byId.get(current)?.parentSpanId ?? null;
    }
    return depth;
  };

  const start = Math.min(...spans.map((span) => nanoToMs(span.startTimeUnixNano)));
  const end = Math.max(...spans.map((span) => nanoToMs(span.endTimeUnixNano)));
  const total = Math.max(1, end - start);

  return [...spans]
    .sort((a, b) => {
      const delta = nanoToMs(a.startTimeUnixNano) - nanoToMs(b.startTimeUnixNano);
      if (delta !== 0) return delta;
      return depthOf(a) - depthOf(b);
    })
    .map((span) => {
      const durationMs = spanDurationMs(span);
      const offsetMs = nanoToMs(span.startTimeUnixNano) - start;
      return {
        span,
        depth: depthOf(span),
        offsetPct: (offsetMs / total) * 100,
        widthPct: Math.max(0.8, (durationMs / total) * 100),
        durationMs,
      };
    });
}

export function spanTone(span: TraceSpan): string {
  if (span.status.code === "STATUS_CODE_ERROR") return "error";
  if (span.name === "tool.call") return "tool";
  if (span.name === "agent.handoff") return "handoff";
  if (span.name === "eval.run") return "eval";
  if (span.name === "gen_ai.chat") return "model";
  return "agent";
}
