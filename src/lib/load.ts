import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { buildSessions } from "./catalog";
import { parseJsonl } from "./parse";
import type { SessionRecord } from "./types";

export interface LoadedTraces {
  sessions: SessionRecord[];
  skipped: number;
  source: string;
}

let cached: LoadedTraces | null = null;

export function resolveTracesPath(
  configured = process.env.TRACES_PATH ?? "data/traces.jsonl",
  cwd = process.cwd(),
): string {
  if (!configured || configured.includes("\0")) {
    throw new Error("TRACES_PATH is invalid");
  }
  const resolved = path.resolve(cwd, configured);
  const root = path.resolve(cwd);
  const relative = path.relative(root, resolved);
  if (relative.startsWith("..") || path.isAbsolute(relative)) {
    throw new Error("TRACES_PATH must stay inside the project directory");
  }
  return resolved;
}

export function loadTraces(force = false): LoadedTraces {
  if (cached && !force && process.env.NODE_ENV !== "development") {
    return cached;
  }

  const source = resolveTracesPath();
  if (!existsSync(source)) {
    cached = { sessions: [], skipped: 0, source };
    return cached;
  }

  const parsed = parseJsonl(readFileSync(source, "utf8"));
  cached = {
    sessions: buildSessions(parsed.spans),
    skipped: parsed.skipped,
    source,
  };
  return cached;
}

export function findSession(traceId: string): SessionRecord | undefined {
  return loadTraces().sessions.find((session) => session.traceId === traceId);
}
