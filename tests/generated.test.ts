import { describe, expect, it } from "vitest";
import { loadTraces } from "@/lib/load";
import { summarize } from "@/lib/metrics";

describe("generated traces", () => {
  it("loads the committed synthetic catalog", () => {
    const loaded = loadTraces(true);
    expect(loaded.sessions.length).toBeGreaterThan(50);
    const summary = summarize(loaded.sessions);
    expect(summary.p50).toBeGreaterThan(0);
    expect(summary.p95).toBeGreaterThanOrEqual(summary.p50);
    expect(summary.costUsd).toBeGreaterThan(0);
    expect(summary.failureCount).toBeGreaterThan(0);
    expect(summary.handoffs).toBeGreaterThan(0);
    expect(summary.evalCount).toBeGreaterThan(0);
  });
});
