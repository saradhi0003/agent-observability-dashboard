import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SpanWaterfall } from "@/components/SpanWaterfall";
import { layoutWaterfall } from "@/lib/waterfall";

describe("SpanWaterfall", () => {
  it("renders nested spans and durations", () => {
    const rows = layoutWaterfall([
      {
        traceId: "t",
        spanId: "root",
        parentSpanId: null,
        name: "agent.session",
        kind: "SERVER",
        startTimeUnixNano: "0",
        endTimeUnixNano: "2000000000",
        status: { code: "STATUS_CODE_OK" },
        attributes: { "agent.name": "tide-concierge" },
      },
      {
        traceId: "t",
        spanId: "tool",
        parentSpanId: "root",
        name: "tool.call",
        kind: "CLIENT",
        startTimeUnixNano: "400000000",
        endTimeUnixNano: "900000000",
        status: { code: "STATUS_CODE_ERROR", message: "timeout" },
        attributes: { "tool.name": "lookup_shipment", "agent.name": "tide-concierge" },
      },
    ]);

    render(<SpanWaterfall rows={rows} />);
    expect(screen.getByTestId("waterfall")).toBeInTheDocument();
    expect(screen.getByText("agent.session")).toBeInTheDocument();
    expect(screen.getByText("tool.call · lookup_shipment")).toBeInTheDocument();
    expect(screen.getAllByTestId("waterfall-row")).toHaveLength(2);
  });
});
