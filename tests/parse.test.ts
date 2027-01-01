import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { buildSessions } from "@/lib/catalog";
import { parseJsonl } from "@/lib/parse";

const fixture = readFileSync(
  path.join(process.cwd(), "tests/fixtures/sample.jsonl"),
  "utf8",
);

describe("parseJsonl", () => {
  it("reads OpenTelemetry-style spans and skips bad lines", () => {
    const result = parseJsonl(fixture);
    expect(result.spans).toHaveLength(8);
    expect(result.skipped).toBe(2);
    expect(result.spans[0]?.attributes["session.id"]).toBe("nlh_0001");
    expect(result.spans[4]?.attributes["error.type"]).toBe("tool_timeout");
  });
});

describe("buildSessions", () => {
  it("groups spans into sessions with cost, tools, and evals", () => {
    const sessions = buildSessions(parseJsonl(fixture).spans);
    expect(sessions).toHaveLength(2);
    const ok = sessions.find((session) => session.sessionId === "nlh_0001");
    const failed = sessions.find((session) => session.sessionId === "nlh_0002");
    expect(ok?.status).toBe("ok");
    expect(ok?.toolCalls).toBe(1);
    expect(ok?.evalPassed).toBe(true);
    expect(ok?.costUsd).toBeCloseTo(0.00027);
    expect(failed?.status).toBe("error");
    expect(failed?.errorType).toBe("tool_timeout");
    expect(failed?.handoffs).toBe(1);
    expect(failed?.evalPassed).toBe(false);
  });
});
