import { FilterBar } from "@/components/FilterBar";
import { formatMs, formatPct } from "@/lib/format";
import { getDashboardData } from "@/lib/query";

export default async function ToolsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const data = getDashboardData(await searchParams);

  return (
    <main className="min-w-0 space-y-5">
      <header>
        <p className="text-xs uppercase tracking-[0.18em] text-teal-300">Tools</p>
        <h2 className="mt-1 text-2xl font-semibold">Tool calls</h2>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Volume, failure share, and latency for each synthetic tool.
        </p>
      </header>
      <FilterBar
        filters={data.filters}
        agents={data.agents}
        models={data.models}
        action="/tools"
      />
      <div className="panel overflow-x-auto" data-testid="tools-table">
        <table className="min-w-[640px] w-full text-left text-sm">
          <thead className="text-xs uppercase tracking-[0.14em] text-[var(--muted)]">
            <tr>
              <th className="px-4 py-3 font-medium">Tool</th>
              <th className="px-4 py-3 font-medium">Calls</th>
              <th className="px-4 py-3 font-medium">Failures</th>
              <th className="px-4 py-3 font-medium">Fail rate</th>
              <th className="px-4 py-3 font-medium">p50</th>
              <th className="px-4 py-3 font-medium">p95</th>
            </tr>
          </thead>
          <tbody>
            {data.summary.tools.map((tool) => (
              <tr key={tool.name} className="border-t border-[var(--line)]">
                <td className="px-4 py-3 font-mono text-xs">{tool.name}</td>
                <td className="px-4 py-3">{tool.calls}</td>
                <td className="px-4 py-3">{tool.failures}</td>
                <td className="px-4 py-3">
                  {formatPct(tool.calls ? tool.failures / tool.calls : 0)}
                </td>
                <td className="px-4 py-3">{formatMs(tool.p50)}</td>
                <td className="px-4 py-3">{formatMs(tool.p95)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
