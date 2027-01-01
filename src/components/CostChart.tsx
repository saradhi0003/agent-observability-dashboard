import { formatUsd, titleCaseAgent } from "@/lib/format";
import type { AgentStat, CostPoint } from "@/lib/types";

export function CostChart({
  points,
  agents,
}: {
  points: CostPoint[];
  agents: AgentStat[];
}) {
  const maxDay = Math.max(0.0001, ...points.map((point) => point.costUsd));
  const maxAgent = Math.max(0.0001, ...agents.map((agent) => agent.costUsd));

  return (
    <section className="panel min-w-0 p-5" data-testid="cost-chart">
      <h2 className="text-sm font-medium">Token cost</h2>
      <p className="text-xs text-[var(--muted)]">
        Daily spend and cost by owning agent
      </p>
      <div className="mt-4 flex h-24 items-end gap-1">
        {points.map((point) => (
          <div
            key={point.date}
            className="flex-1 rounded-t bg-sky-300/80"
            style={{ height: `${(point.costUsd / maxDay) * 100}%` }}
            title={`${point.date} ${formatUsd(point.costUsd)}`}
          />
        ))}
      </div>
      <ul className="mt-4 space-y-2">
        {agents.map((agent) => (
          <li key={agent.name}>
            <div className="mb-1 flex justify-between text-xs">
              <span>{titleCaseAgent(agent.name)}</span>
              <span className="text-[var(--muted)]">{formatUsd(agent.costUsd)}</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-white/5">
              <div
                className="h-full rounded-full bg-sky-300"
                style={{ width: `${(agent.costUsd / maxAgent) * 100}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
