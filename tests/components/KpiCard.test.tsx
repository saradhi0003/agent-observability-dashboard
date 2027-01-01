import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { KpiCard } from "@/components/KpiCard";

describe("KpiCard", () => {
  it("renders the metric label and value", () => {
    render(
      <KpiCard
        testId="kpi-p95"
        label="p95 latency"
        value="2.40 s"
        hint="Tail session duration"
        tone="warn"
      />,
    );
    expect(screen.getByTestId("kpi-p95")).toHaveTextContent("p95 latency");
    expect(screen.getByTestId("kpi-p95")).toHaveTextContent("2.40 s");
    expect(screen.getByText("Tail session duration")).toBeInTheDocument();
  });
});
