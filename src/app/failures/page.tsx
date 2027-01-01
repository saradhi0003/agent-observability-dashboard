import Link from "next/link";
import { FilterBar } from "@/components/FilterBar";
import { KpiCard } from "@/components/KpiCard";
import { SessionTable } from "@/components/SessionTable";
import { formatInt, formatPct, titleCaseAgent } from "@/lib/format";
import { filtersToQuery } from "@/lib/filters";
import { getDashboardData } from "@/lib/query";

export default async function FailuresPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const scoped = getDashboardData({ ...params, status: "all" });
  const failed = scoped.sessions.filter((session) => session.status === "error");
  const evalFails = scoped.sessions.filter((session) => session.evalPassed === false);
  const failureRate = scoped.sessions.length
    ? failed.length / scoped.sessions.length
    : 0;
  const list = failed;

  return (
    <main className="min-w-0 space-y-5" data-testid="failures-view">
      <header>
        <p className="text-xs uppercase tracking-[0.18em] text-rose-300">Failures</p>
        <h2 className="mt-1 text-2xl font-semibold">Error and eval misses</h2>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Tool timeouts, model limits, policy blocks, and eval regressions.
        </p>
      </header>
      <FilterBar
        filters={{ ...scoped.filters, status: "error" }}
        agents={scoped.agents}
        models={scoped.models}
        action="/failures"
      />
      <section className="grid gap-3 md:grid-cols-3">
        <KpiCard
          testId="kpi-failure-count"
          label="Failed sessions"
          value={formatInt(failed.length)}
          hint={`of ${formatInt(scoped.sessions.length)} matching sessions`}
          tone="danger"
        />
        <KpiCard
          testId="kpi-failure-rate"
          label="Failure rate"
          value={formatPct(failureRate)}
          hint="Failed sessions in the current filter"
          tone="warn"
        />
        <KpiCard
          testId="kpi-eval-fails"
          label="Eval misses"
          value={formatInt(evalFails.length)}
          hint="Sessions whose eval check failed"
        />
      </section>
      <section className="grid gap-4 lg:grid-cols-2">
        <div className="panel p-5">
          <h3 className="text-sm font-medium">Failures by type</h3>
          <ul className="mt-4 space-y-2">
            {scoped.summary.failuresByType.map((item) => (
              <li
                key={item.name}
                className="flex items-center justify-between rounded-lg bg-white/3 px-3 py-2 text-sm"
              >
                <span>{item.name}</span>
                <span className="text-[var(--muted)]">{item.count}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="panel p-5">
          <h3 className="text-sm font-medium">Owning agents with failures</h3>
          <ul className="mt-4 space-y-2">
            {scoped.summary.agents
              .filter((agent) => agent.failures > 0)
              .map((agent) => (
                <li
                  key={agent.name}
                  className="flex items-center justify-between rounded-lg bg-white/3 px-3 py-2 text-sm"
                >
                  <span>{titleCaseAgent(agent.name)}</span>
                  <span className="text-[var(--muted)]">{agent.failures}</span>
                </li>
              ))}
          </ul>
        </div>
      </section>
      <SessionTable sessions={list} querySuffix={filtersToQuery(scoped.filters)} />
      <p className="text-xs text-[var(--muted)]">
        Open a session to inspect the failing span in the{" "}
        <Link href="/sessions" className="text-teal-200 hover:underline">
          waterfall
        </Link>
        .
      </p>
    </main>
  );
}
