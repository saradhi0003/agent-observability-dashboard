import { describe, expect, it } from "vitest";
import { applyFilters, parseFilters } from "@/lib/filters";
import { percentile, summarize } from "@/lib/metrics";
import { resolveTracesPath } from "@/lib/load";
import type { SessionRecord } from "@/lib/types";
import { layoutWaterfall } from "@/lib/waterfall";

function session(partial: Partial<SessionRecord> & Pick<SessionRecord, "sessionId" | "durationMs">): SessionRecord {
  return {
    traceId: partial.sessionId,
    startedAt: "2026-12-30T12:00:00.000Z",
    endedAt: "2026-12-30T12:00:02.000Z",
    agent: "tide-concierge",
    agents: ["tide-concierge"],
    model: "harbor-mini",
    status: "ok",
    inputTokens: 100,
    outputTokens: 20,
    costUsd: 0.01,
    toolCalls: 1,
    handoffs: 0,
    evalPassed: true,
    spans: [],
    ...partial,
  };
}

describe("percentile", () => {
  it("computes nearest-rank p50 and p95", () => {
    const values = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
    expect(percentile(values, 50)).toBe(50);
    expect(percentile(values, 95)).toBe(100);
    expect(percentile([], 50)).toBe(0);
  });
});

describe("summarize", () => {
  it("rolls up latency, cost, failures, and evals", () => {
    const summary = summarize([
      session({ sessionId: "a", durationMs: 100, costUsd: 0.2 }),
      session({ sessionId: "b", durationMs: 300, costUsd: 0.3, status: "error", errorType: "tool_timeout", evalPassed: false }),
      session({ sessionId: "c", durationMs: 200, costUsd: 0.5, agent: "chart-pilot", agents: ["chart-pilot"] }),
    ]);
    expect(summary.sessionCount).toBe(3);
    expect(summary.p50).toBe(200);
    expect(summary.p95).toBe(300);
    expect(summary.costUsd).toBeCloseTo(1);
    expect(summary.failureCount).toBe(1);
    expect(summary.evalPassRate).toBeCloseTo(2 / 3);
  });
});

describe("filters", () => {
  it("filters by agent, status, and query", () => {
    const sessions = [
      session({ sessionId: "nlh_1", durationMs: 100 }),
      session({
        sessionId: "nlh_2",
        durationMs: 200,
        agent: "chart-pilot",
        agents: ["harbor-master", "chart-pilot"],
        status: "error",
      }),
    ];
    const filters = parseFilters({ agent: "chart-pilot", status: "error", q: "nlh_2" });
    expect(applyFilters(sessions, filters)).toHaveLength(1);
  });
});

describe("resolveTracesPath", () => {
  it("rejects paths outside the project", () => {
    expect(() => resolveTracesPath("../secret.jsonl", "/workspace")).toThrow(
      /inside the project/,
    );
  });
});

describe("layoutWaterfall", () => {
  it("assigns depth and relative offsets", () => {
    const rows = layoutWaterfall([
      {
        traceId: "t",
        spanId: "root",
        parentSpanId: null,
        name: "agent.session",
        kind: "SERVER",
        startTimeUnixNano: "0",
        endTimeUnixNano: "100000000",
        status: { code: "STATUS_CODE_OK" },
        attributes: {},
      },
      {
        traceId: "t",
        spanId: "child",
        parentSpanId: "root",
        name: "tool.call",
        kind: "CLIENT",
        startTimeUnixNano: "25000000",
        endTimeUnixNano: "50000000",
        status: { code: "STATUS_CODE_OK" },
        attributes: { "tool.name": "lookup_shipment" },
      },
    ]);
    expect(rows[0]?.depth).toBe(0);
    expect(rows[1]?.depth).toBe(1);
    expect(rows[1]?.offsetPct).toBeGreaterThan(0);
  });
});
