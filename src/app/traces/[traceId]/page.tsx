import Link from "next/link";
import { notFound } from "next/navigation";
import { KpiCard } from "@/components/KpiCard";
import { SpanWaterfall } from "@/components/SpanWaterfall";
import { StatusBadge } from "@/components/StatusBadge";
import { formatDateTime, formatInt, formatMs, formatUsd, titleCaseAgent } from "@/lib/format";
import { findSession } from "@/lib/load";
import { layoutWaterfall } from "@/lib/waterfall";

export default async function TracePage({
  params,
}: {
  params: Promise<{ traceId: string }>;
}) {
  const { traceId } = await params;
  const session = findSession(traceId);
  if (!session) notFound();

  const rows = layoutWaterfall(session.spans);

  return (
    <main className="min-w-0 space-y-5" data-testid="trace-detail">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-teal-300">Trace</p>
          <h2 className="mt-1 font-mono text-2xl font-semibold">{session.sessionId}</h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            {titleCaseAgent(session.agent)} · {session.model} · {formatDateTime(session.startedAt)} UTC
          </p>
        </div>
        <div className="flex items-center gap-3">
          <StatusBadge status={session.status} />
          <Link href="/sessions" className="text-sm text-teal-200 hover:underline">
            Back to sessions
          </Link>
        </div>
      </header>

      <section className="grid gap-3 md:grid-cols-4">
        <KpiCard testId="trace-duration" label="Duration" value={formatMs(session.durationMs)} />
        <KpiCard testId="trace-cost" label="Cost" value={formatUsd(session.costUsd)} />
        <KpiCard
          testId="trace-tokens"
          label="Tokens"
          value={formatInt(session.inputTokens + session.outputTokens)}
        />
        <KpiCard
          testId="trace-eval"
          label="Eval"
          value={
            session.evalPassed === undefined
              ? "—"
              : session.evalPassed
                ? "Pass"
                : "Fail"
          }
          hint={session.evalName}
        />
      </section>

      {session.errorMessage ? (
        <div className="panel border-rose-400/30 p-4 text-sm text-rose-200">
          {session.errorType}: {session.errorMessage}
        </div>
      ) : null}

      <SpanWaterfall rows={rows} />
    </main>
  );
}
