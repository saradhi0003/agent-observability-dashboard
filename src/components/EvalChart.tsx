import { formatPct, titleCaseAgent } from "@/lib/format";
import type { AgentStat } from "@/lib/types";

export function EvalChart({
  agents,
  passRate,
}: {
  agents: AgentStat[];
  passRate: number | null;
}) {
  return (
    <section className="panel p-5" data-testid="eval-chart">
      <div className="flex items-end justify-between">
        <div>
          <h2 className="text-sm font-medium">Eval pass rate</h2>
          <p className="text-xs text-[var(--muted)]">
            Groundedness, policy, ETA, and tone checks
          </p>
        </div>
        <p className="text-xl font-semibold text-teal-300">{formatPct(passRate)}</p>
      </div>
      <ul className="mt-4 space-y-3">
        {agents.map((agent) => (
          <li key={agent.name}>
            <div className="mb-1 flex justify-between text-xs">
              <span>{titleCaseAgent(agent.name)}</span>
              <span className="text-[var(--muted)]">{formatPct(agent.evalPassRate)}</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-white/5">
              <div
                className="h-full rounded-full bg-teal-300"
                style={{ width: `${(agent.evalPassRate ?? 0) * 100}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
