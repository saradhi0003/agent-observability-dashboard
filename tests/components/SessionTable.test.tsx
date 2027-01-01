import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SessionTable } from "@/components/SessionTable";
import type { SessionRecord } from "@/lib/types";

const session: SessionRecord = {
  sessionId: "nlh_0001",
  traceId: "abc123",
  startedAt: "2026-12-30T12:00:00.000Z",
  endedAt: "2026-12-30T12:00:02.000Z",
  durationMs: 2000,
  agent: "tide-concierge",
  agents: ["tide-concierge"],
  model: "harbor-mini",
  status: "ok",
  inputTokens: 100,
  outputTokens: 20,
  costUsd: 0.0123,
  toolCalls: 2,
  handoffs: 0,
  evalPassed: true,
  spans: [],
};

describe("SessionTable", () => {
  it("renders session rows and links to the trace", () => {
    render(<SessionTable sessions={[session]} />);
    expect(screen.getByTestId("session-table")).toBeInTheDocument();
    expect(screen.getByText("nlh_0001")).toHaveAttribute("href", "/traces/abc123");
    expect(screen.getByText("Tide Concierge")).toBeInTheDocument();
    expect(screen.getByText("nlh_0001")).toBeInTheDocument();
  });

  it("shows an empty state when no sessions match", () => {
    render(<SessionTable sessions={[]} />);
    expect(screen.getByTestId("session-table-empty")).toBeInTheDocument();
  });
});
