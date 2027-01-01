import Link from "next/link";
import { formatDateTime, formatMs, formatUsd, shortId, titleCaseAgent } from "@/lib/format";
import type { SessionRecord } from "@/lib/types";
import { StatusBadge } from "./StatusBadge";

export function SessionTable({
  sessions,
  querySuffix = "",
}: {
  sessions: SessionRecord[];
  querySuffix?: string;
}) {
  if (sessions.length === 0) {
    return (
      <div className="panel px-5 py-8 text-sm text-[var(--muted)]" data-testid="session-table-empty">
        No sessions match the current filters.
      </div>
    );
  }

  return (
    <div className="panel overflow-x-auto" data-testid="session-table">
      <table className="min-w-[760px] w-full text-left text-sm">
        <thead className="bg-white/3 text-xs uppercase tracking-[0.14em] text-[var(--muted)]">
          <tr>
            <th className="px-4 py-3 font-medium">Session</th>
            <th className="px-4 py-3 font-medium">Agent</th>
            <th className="px-4 py-3 font-medium">Started</th>
            <th className="px-4 py-3 font-medium">Duration</th>
            <th className="px-4 py-3 font-medium">Cost</th>
            <th className="px-4 py-3 font-medium">Tools</th>
            <th className="px-4 py-3 font-medium">Eval</th>
            <th className="px-4 py-3 font-medium">Status</th>
          </tr>
        </thead>
        <tbody>
          {sessions.map((session) => (
            <tr
              key={session.traceId}
              className="border-t border-[var(--line)] hover:bg-white/3"
              data-testid="session-row"
            >
              <td className="px-4 py-3 font-mono text-xs">
                <Link
                  className="text-teal-200 hover:underline"
                  href={`/traces/${session.traceId}${querySuffix}`}
                >
                  {session.sessionId}
                </Link>
                <div className="text-[10px] text-[var(--muted)]">
                  {shortId(session.traceId, 12)}
                </div>
              </td>
              <td className="px-4 py-3">
                {session.agents.map(titleCaseAgent).join(" · ")}
              </td>
              <td className="px-4 py-3 text-[var(--muted)]">
                {formatDateTime(session.startedAt)}
              </td>
              <td className="px-4 py-3">{formatMs(session.durationMs)}</td>
              <td className="px-4 py-3">{formatUsd(session.costUsd)}</td>
              <td className="px-4 py-3">{session.toolCalls}</td>
              <td className="px-4 py-3">
                {session.evalPassed === undefined
                  ? "—"
                  : session.evalPassed
                    ? "Pass"
                    : "Fail"}
              </td>
              <td className="px-4 py-3">
                <StatusBadge status={session.status} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
