import { formatMs } from "@/lib/format";
import { attrString } from "@/lib/parse";
import type { WaterfallRow } from "@/lib/types";
import { spanTone } from "@/lib/waterfall";

const TONE_CLASS: Record<string, string> = {
  error: "bg-rose-400",
  tool: "bg-sky-300",
  handoff: "bg-violet-300",
  eval: "bg-amber-300",
  model: "bg-teal-300",
  agent: "bg-slate-300",
};

export function SpanWaterfall({ rows }: { rows: WaterfallRow[] }) {
  return (
    <section className="panel overflow-hidden" data-testid="waterfall">
      <div className="border-b border-[var(--line)] px-5 py-4">
        <h2 className="text-sm font-medium">Span waterfall</h2>
        <p className="text-xs text-[var(--muted)]">
          Nested agent, model, tool, hand-off, and eval spans
        </p>
      </div>
      <ol className="divide-y divide-[var(--line)]">
        {rows.map((row) => {
          const tool = attrString(row.span, "tool.name");
          const agent = attrString(row.span, "agent.name");
          const label = tool ? `${row.span.name} · ${tool}` : row.span.name;
          return (
            <li
              key={row.span.spanId}
              className="grid grid-cols-1 items-center gap-2 px-4 py-2.5 md:grid-cols-[220px_minmax(0,1fr)_88px] md:gap-3 md:px-5"
              data-testid="waterfall-row"
            >
              <div
                className="flex items-start justify-between gap-3 md:block"
                style={{ paddingLeft: row.depth * 12 }}
              >
                <div className="min-w-0">
                  <p className="truncate text-sm">{label}</p>
                  <p className="truncate text-[11px] text-[var(--muted)]">
                    {agent ?? row.span.kind}
                  </p>
                </div>
                <p className="shrink-0 font-mono text-xs text-[var(--muted)] md:hidden">
                  {formatMs(row.durationMs)}
                </p>
              </div>
              <div className="relative h-6 rounded bg-white/4">
                <div
                  className={`absolute top-1 h-4 rounded ${TONE_CLASS[spanTone(row.span)]}`}
                  style={{
                    left: `${row.offsetPct}%`,
                    width: `${row.widthPct}%`,
                  }}
                />
              </div>
              <p className="hidden text-right font-mono text-xs text-[var(--muted)] md:block">
                {formatMs(row.durationMs)}
              </p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
