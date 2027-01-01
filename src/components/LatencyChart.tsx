import { formatMs } from "@/lib/format";
import type { LatencyPoint } from "@/lib/types";

export function LatencyChart({ points }: { points: LatencyPoint[] }) {
  const max = Math.max(1, ...points.map((point) => point.p95));

  return (
    <section className="panel min-w-0 p-5" data-testid="latency-chart">
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <h2 className="text-sm font-medium">Latency by day</h2>
          <p className="text-xs text-[var(--muted)]">p50 and p95 session duration</p>
        </div>
        <div className="flex gap-3 text-xs text-[var(--muted)]">
          <span className="inline-flex items-center gap-1">
            <i className="h-2 w-2 rounded-full bg-teal-300" /> p50
          </span>
          <span className="inline-flex items-center gap-1">
            <i className="h-2 w-2 rounded-full bg-amber-300" /> p95
          </span>
        </div>
      </div>
      {points.length === 0 ? (
        <p className="text-sm text-[var(--muted)]">No sessions in this filter.</p>
      ) : (
        <div className="flex h-44 min-w-0 items-end gap-1 overflow-x-auto sm:gap-2">
          {points.map((point) => (
            <div key={point.date} className="flex min-w-[18px] flex-1 flex-col items-center gap-2">
              <div className="flex h-36 w-full items-end justify-center gap-1">
                <div
                  className="w-2.5 rounded-t bg-teal-300/90"
                  style={{ height: `${(point.p50 / max) * 100}%` }}
                  title={`${point.date} p50 ${formatMs(point.p50)}`}
                />
                <div
                  className="w-2.5 rounded-t bg-amber-300/90"
                  style={{ height: `${(point.p95 / max) * 100}%` }}
                  title={`${point.date} p95 ${formatMs(point.p95)}`}
                />
              </div>
              <span className="truncate text-[10px] text-[var(--muted)]">
                {point.date.slice(5)}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
