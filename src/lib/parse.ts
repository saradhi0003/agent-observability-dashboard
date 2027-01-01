import type { AttrValue, SpanKind, StatusCode, TraceSpan } from "./types";

export interface ParseResult {
  spans: TraceSpan[];
  skipped: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readAttrValue(value: unknown): AttrValue | undefined {
  if (
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean"
  ) {
    return value;
  }
  if (!isRecord(value)) return undefined;
  if ("stringValue" in value) return String(value.stringValue);
  if ("intValue" in value) return Number(value.intValue);
  if ("doubleValue" in value) return Number(value.doubleValue);
  if ("boolValue" in value) return Boolean(value.boolValue);
  return undefined;
}

export function normalizeAttributes(
  raw: unknown,
): Record<string, AttrValue> {
  const attributes: Record<string, AttrValue> = {};
  if (Array.isArray(raw)) {
    for (const entry of raw) {
      if (!isRecord(entry) || typeof entry.key !== "string") continue;
      const parsed = readAttrValue(entry.value);
      if (parsed !== undefined) attributes[entry.key] = parsed;
    }
    return attributes;
  }
  if (isRecord(raw)) {
    for (const [key, value] of Object.entries(raw)) {
      const parsed = readAttrValue(value);
      if (parsed !== undefined) attributes[key] = parsed;
    }
  }
  return attributes;
}

function asStatus(raw: unknown): TraceSpan["status"] {
  if (!isRecord(raw)) return { code: "STATUS_CODE_UNSET" };
  const code = String(raw.code ?? "STATUS_CODE_UNSET") as StatusCode;
  const allowed: StatusCode[] = [
    "STATUS_CODE_UNSET",
    "STATUS_CODE_OK",
    "STATUS_CODE_ERROR",
  ];
  return {
    code: allowed.includes(code) ? code : "STATUS_CODE_UNSET",
    message: typeof raw.message === "string" ? raw.message : undefined,
  };
}

function asKind(raw: unknown): SpanKind {
  if (raw === "SERVER" || raw === "CLIENT" || raw === "INTERNAL") return raw;
  return "INTERNAL";
}

export function parseSpan(raw: unknown): TraceSpan | null {
  if (!isRecord(raw)) return null;
  if (typeof raw.traceId !== "string" || typeof raw.spanId !== "string") {
    return null;
  }
  if (typeof raw.name !== "string") return null;
  if (
    typeof raw.startTimeUnixNano !== "string" &&
    typeof raw.startTimeUnixNano !== "number"
  ) {
    return null;
  }
  if (
    typeof raw.endTimeUnixNano !== "string" &&
    typeof raw.endTimeUnixNano !== "number"
  ) {
    return null;
  }

  const parent =
    typeof raw.parentSpanId === "string" && raw.parentSpanId.length > 0
      ? raw.parentSpanId
      : null;

  return {
    traceId: raw.traceId,
    spanId: raw.spanId,
    parentSpanId: parent,
    name: raw.name,
    kind: asKind(raw.kind),
    startTimeUnixNano: String(raw.startTimeUnixNano),
    endTimeUnixNano: String(raw.endTimeUnixNano),
    status: asStatus(raw.status),
    attributes: normalizeAttributes(raw.attributes),
  };
}

export function parseJsonl(text: string): ParseResult {
  const spans: TraceSpan[] = [];
  let skipped = 0;
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    try {
      const parsed = parseSpan(JSON.parse(trimmed) as unknown);
      if (parsed) spans.push(parsed);
      else skipped += 1;
    } catch {
      skipped += 1;
    }
  }
  return { spans, skipped };
}

export function nanoToMs(nano: string): number {
  return Number(nano) / 1_000_000;
}

export function spanDurationMs(span: TraceSpan): number {
  return Math.max(0, nanoToMs(span.endTimeUnixNano) - nanoToMs(span.startTimeUnixNano));
}

export function attrString(span: TraceSpan, key: string): string | undefined {
  const value = span.attributes[key];
  return value === undefined ? undefined : String(value);
}

export function attrNumber(span: TraceSpan, key: string): number {
  const value = span.attributes[key];
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

export function attrBoolean(span: TraceSpan, key: string): boolean | undefined {
  const value = span.attributes[key];
  if (typeof value === "boolean") return value;
  if (value === "true") return true;
  if (value === "false") return false;
  return undefined;
}
