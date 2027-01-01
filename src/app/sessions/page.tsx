import { FilterBar } from "@/components/FilterBar";
import { SessionTable } from "@/components/SessionTable";
import { filtersToQuery } from "@/lib/filters";
import { getDashboardData } from "@/lib/query";

export default async function SessionsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const data = getDashboardData(await searchParams);

  return (
    <main className="min-w-0 space-y-5">
      <header>
        <p className="text-xs uppercase tracking-[0.18em] text-teal-300">Sessions</p>
        <h2 className="mt-1 text-2xl font-semibold">Agent sessions</h2>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Filter by agent, model, status, date, or identifier, then open a trace.
        </p>
      </header>
      <FilterBar
        filters={data.filters}
        agents={data.agents}
        models={data.models}
        action="/sessions"
      />
      <SessionTable
        sessions={data.sessions}
        querySuffix={filtersToQuery(data.filters)}
      />
    </main>
  );
}
