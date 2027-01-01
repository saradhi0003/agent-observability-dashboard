import { CostChart } from "@/components/CostChart";
import { EmptyState } from "@/components/EmptyState";
import { EvalChart } from "@/components/EvalChart";
import { FilterBar } from "@/components/FilterBar";
import { KpiCard } from "@/components/KpiCard";
import { LatencyChart } from "@/components/LatencyChart";
import { SessionTable } from "@/components/SessionTable";
import { formatInt, formatMs, formatPct, formatUsd } from "@/lib/format";
import { filtersToQuery } from "@/lib/filters";
import { getDashboardData } from "@/lib/query";

export default async function OverviewPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const data = getDashboardData(params);
  const suffix = filtersToQuery(data.filters);

  return (
    <main className="min-w-0 space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-teal-300">
            Overview
          </p>
          <h2 className="mt-1 text-2xl font-semibold">Fleet health</h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            {formatInt(data.summary.sessionCount)} sessions from OpenTelemetry-style JSONL
          </p>
        </div>
        <p className="rounded-full border border-[var(--line)] px-3 py-1 text-xs text-[var(--muted)]">
          Synthetic Northline Harbor traces
        </p>
      </header>

      <FilterBar
        filters={data.filters}
        agents={data.agents}
        models={data.models}
        action="/"
      />

      {data.sessions.length === 0 ? (
        <EmptyState
          title="No sessions match these filters"
          body="Clear a filter or regenerate the synthetic trace file."
        />
      ) : (
        <>
          <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-6">
            <KpiCard
              testId="kpi-sessions"
              label="Sessions"
              value={formatInt(data.summary.sessionCount)}
              hint={`${formatInt(data.summary.toolCalls)} tool calls`}
            />
            <KpiCard
              testId="kpi-p50"
              label="p50 latency"
              value={formatMs(data.summary.p50)}
              hint="Median session duration"
              tone="ok"
            />
            <KpiCard
              testId="kpi-p95"
              label="p95 latency"
              value={formatMs(data.summary.p95)}
              hint="Tail session duration"
              tone="warn"
            />
            <KpiCard
              testId="kpi-cost"
              label="Token cost"
              value={formatUsd(data.summary.costUsd)}
              hint={`${formatInt(data.summary.inputTokens + data.summary.outputTokens)} tokens`}
            />
            <KpiCard
              testId="kpi-eval"
              label="Eval pass rate"
              value={formatPct(data.summary.evalPassRate)}
              hint={`${formatInt(data.summary.evalCount)} scored sessions`}
              tone="ok"
            />
            <KpiCard
              testId="kpi-failures"
              label="Failures"
              value={formatInt(data.summary.failureCount)}
              hint={`${formatPct(data.summary.failureRate)} of sessions`}
              tone="danger"
            />
          </section>

          <section className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
            <LatencyChart points={data.summary.latencyByDay} />
            <CostChart
              points={data.summary.costByDay}
              agents={data.summary.agents}
            />
          </section>

          <section className="grid gap-4 xl:grid-cols-2">
            <EvalChart
              agents={data.summary.agents}
              passRate={data.summary.evalPassRate}
            />
            <section className="panel p-5" data-testid="handoff-summary">
              <h2 className="text-sm font-medium">Hand-offs</h2>
              <p className="text-xs text-[var(--muted)]">
                {formatInt(data.summary.handoffs)} transfers between agents
              </p>
              <ul className="mt-4 space-y-2 text-sm">
                {data.summary.handoffPairs.slice(0, 6).map((pair) => (
                  <li
                    key={`${pair.from}-${pair.to}`}
                    className="flex items-center justify-between rounded-lg bg-white/3 px-3 py-2"
                  >
                    <span>
                      {pair.from} → {pair.to}
                    </span>
                    <span className="text-[var(--muted)]">{pair.count}</span>
                  </li>
                ))}
              </ul>
            </section>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-medium">Recent sessions</h2>
            <SessionTable
              sessions={data.sessions.slice(0, 8)}
              querySuffix={suffix}
            />
          </section>
        </>
      )}
    </main>
  );
}
