import { FilterBar } from "@/components/FilterBar";
import { titleCaseAgent } from "@/lib/format";
import { getDashboardData } from "@/lib/query";

export default async function HandoffsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const data = getDashboardData(await searchParams);
  const agents = data.agents;
  const counts = new Map(
    data.summary.handoffPairs.map((pair) => [`${pair.from}|${pair.to}`, pair.count]),
  );
  const max = Math.max(1, ...data.summary.handoffPairs.map((pair) => pair.count));

  return (
    <main className="min-w-0 space-y-5">
      <header>
        <p className="text-xs uppercase tracking-[0.18em] text-violet-300">Hand-offs</p>
        <h2 className="mt-1 text-2xl font-semibold">Agent transfers</h2>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Harbor Master routes work to specialists, and specialists escalate to Keel Guard.
        </p>
      </header>
      <FilterBar
        filters={data.filters}
        agents={data.agents}
        models={data.models}
        action="/handoffs"
      />
      <div className="panel overflow-x-auto p-5" data-testid="handoff-matrix">
        <table className="min-w-full text-center text-xs">
          <thead>
            <tr>
              <th className="px-3 py-2 text-left text-[var(--muted)]">From \ To</th>
              {agents.map((agent) => (
                <th key={agent} className="px-3 py-2 font-medium">
                  {titleCaseAgent(agent)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {agents.map((from) => (
              <tr key={from}>
                <th className="px-3 py-2 text-left font-medium">
                  {titleCaseAgent(from)}
                </th>
                {agents.map((to) => {
                  const count = counts.get(`${from}|${to}`) ?? 0;
                  return (
                    <td key={to} className="px-3 py-2">
                      <span
                        className="inline-flex min-w-10 justify-center rounded-md px-2 py-1"
                        style={{
                          background:
                            count === 0
                              ? "rgba(255,255,255,0.03)"
                              : `rgba(196, 181, 253, ${0.15 + (count / max) * 0.55})`,
                        }}
                      >
                        {count}
                      </span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
