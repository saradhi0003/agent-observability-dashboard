import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { estimateCostUsd } from "../src/lib/cost";

const SEED = 42;
const SESSION_COUNT = 120;
const WINDOW_END = Date.parse("2026-12-31T22:00:00.000Z");
const WINDOW_DAYS = 14;

type AgentName =
  | "harbor-master"
  | "tide-concierge"
  | "chart-pilot"
  | "ledger-clerk"
  | "keel-guard";

const MODELS = ["harbor-mini", "harbor-pro", "harbor-reason"] as const;

const TOOLS: Record<AgentName, string[]> = {
  "harbor-master": ["route_intent", "notify_customer", "write_ticket"],
  "tide-concierge": ["lookup_shipment", "notify_customer", "write_ticket"],
  "chart-pilot": ["quote_lane", "lookup_shipment", "check_hazmat"],
  "ledger-clerk": ["fetch_invoice", "write_ticket", "notify_customer"],
  "keel-guard": ["search_policy", "check_hazmat", "write_ticket"],
};

const EVALS = ["groundedness", "policy_adherence", "eta_accuracy", "tone_safety"];

const PROMPTS = [
  "Where is container NLH-20418 and will it make the Friday cutoff?",
  "Requote the Rotterdam to Savannah lane after the weather hold.",
  "The invoice for booking BK-8831 looks higher than the quote.",
  "Can we load Class 3 solvents on the coastal feeder this week?",
  "Customer asked for a revised ETA after the crane delay in harbor.",
];

type ModelName = (typeof MODELS)[number];

interface OtelAttr {
  key: string;
  value:
    | { stringValue: string }
    | { intValue: number }
    | { doubleValue: number }
    | { boolValue: boolean };
}

interface OtelSpan {
  traceId: string;
  spanId: string;
  parentSpanId: string;
  name: string;
  kind: "INTERNAL" | "SERVER" | "CLIENT";
  startTimeUnixNano: string;
  endTimeUnixNano: string;
  status: { code: "STATUS_CODE_OK" | "STATUS_CODE_ERROR"; message?: string };
  attributes: OtelAttr[];
  resource: { attributes: OtelAttr[] };
}

function mulberry32(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(SEED);

function pick<T>(items: readonly T[]): T {
  return items[Math.floor(rand() * items.length)] as T;
}

function int(min: number, max: number): number {
  return Math.floor(rand() * (max - min + 1)) + min;
}

function hex(bytes: number): string {
  let out = "";
  for (let i = 0; i < bytes; i += 1) {
    out += int(0, 255).toString(16).padStart(2, "0");
  }
  return out;
}

function attr(key: string, value: string | number | boolean): OtelAttr {
  if (typeof value === "boolean") return { key, value: { boolValue: value } };
  if (typeof value === "number") {
    return Number.isInteger(value)
      ? { key, value: { intValue: value } }
      : { key, value: { doubleValue: value } };
  }
  return { key, value: { stringValue: value } };
}

function nano(ms: number): string {
  return String(Math.round(ms) * 1_000_000);
}

const RESOURCE: OtelAttr[] = [
  attr("service.name", "northline-agents"),
  attr("deployment.environment", "synthetic"),
  attr("company.name", "Northline Harbor"),
];

function span(partial: Omit<OtelSpan, "resource">): OtelSpan {
  return { ...partial, resource: { attributes: RESOURCE } };
}

function choosePrimaryAgent(): AgentName {
  const roll = rand();
  if (roll < 0.28) return "tide-concierge";
  if (roll < 0.5) return "chart-pilot";
  if (roll < 0.7) return "ledger-clerk";
  if (roll < 0.86) return "keel-guard";
  return "harbor-master";
}

function chooseModel(agent: AgentName): ModelName {
  if (agent === "keel-guard" || agent === "harbor-master") {
    return rand() < 0.55 ? "harbor-reason" : "harbor-pro";
  }
  if (agent === "tide-concierge") {
    return rand() < 0.6 ? "harbor-mini" : "harbor-pro";
  }
  return pick(MODELS);
}

function generateSession(index: number): OtelSpan[] {
  const traceId = hex(16);
  const sessionId = `nlh_${String(index + 1).padStart(4, "0")}`;
  const startMs =
    WINDOW_END -
    rand() * WINDOW_DAYS * 24 * 60 * 60 * 1000 -
    int(0, 40) * 60 * 1000;
  const primary = choosePrimaryAgent();
  const orchestrated = primary !== "harbor-master" && rand() < 0.42;
  const rootAgent: AgentName = orchestrated ? "harbor-master" : primary;
  const model = chooseModel(primary);
  const prompt = pick(PROMPTS);
  const spans: OtelSpan[] = [];

  const rootId = hex(8);
  let cursor = startMs;
  const failRoll = rand();
  const failureKind =
    failRoll < 0.07
      ? "tool_timeout"
      : failRoll < 0.12
        ? "model_rate_limit"
        : failRoll < 0.16
          ? "policy_block"
          : failRoll < 0.19
            ? "eval_regression"
            : null;

  const push = (
    name: string,
    parent: string,
    duration: number,
    attributes: OtelAttr[],
    error?: { type: string; message: string },
    kind: OtelSpan["kind"] = "INTERNAL",
  ): string => {
    const id = hex(8);
    const start = cursor;
    const end = cursor + duration;
    cursor = end + int(8, 40);
    spans.push(
      span({
        traceId,
        spanId: id,
        parentSpanId: parent,
        name,
        kind,
        startTimeUnixNano: nano(start),
        endTimeUnixNano: nano(end),
        status: error
          ? { code: "STATUS_CODE_ERROR", message: error.message }
          : { code: "STATUS_CODE_OK" },
        attributes: error
          ? [...attributes, attr("error.type", error.type)]
          : attributes,
      }),
    );
    return id;
  };

  const rootDurationGuess = int(1800, failureKind ? 9200 : 6400);
  spans.push(
    span({
      traceId,
      spanId: rootId,
      parentSpanId: "",
      name: "agent.session",
      kind: "SERVER",
      startTimeUnixNano: nano(startMs),
      endTimeUnixNano: nano(startMs + rootDurationGuess),
      status: { code: "STATUS_CODE_OK" },
      attributes: [
        attr("session.id", sessionId),
        attr("agent.name", rootAgent),
        attr("session.prompt", prompt),
        attr("gen_ai.request.model", model),
      ],
    }),
  );

  const rootInvoke = push(
    "agent.invoke",
    rootId,
    int(80, 180),
    [
      attr("session.id", sessionId),
      attr("agent.name", rootAgent),
      attr("gen_ai.request.model", model),
    ],
  );

  const inputTokens = int(420, 1800);
  const outputTokens = int(90, 520);
  const chatCost = estimateCostUsd(model, inputTokens, outputTokens);
  const chatError =
    failureKind === "model_rate_limit"
      ? {
          type: "model_rate_limit",
          message: "Upstream model harbor pool returned a synthetic rate limit.",
        }
      : undefined;
  push(
    "gen_ai.chat",
    rootInvoke,
    int(280, 1400),
    [
      attr("session.id", sessionId),
      attr("agent.name", rootAgent),
      attr("gen_ai.operation.name", "chat"),
      attr("gen_ai.request.model", model),
      attr("gen_ai.usage.input_tokens", inputTokens),
      attr("gen_ai.usage.output_tokens", outputTokens),
      attr("gen_ai.usage.cost_usd", Number(chatCost.toFixed(6))),
    ],
    chatError,
    "CLIENT",
  );

  let worker: AgentName = primary;
  let workerParent = rootInvoke;
  if (orchestrated) {
    const handoffError =
      failureKind === "policy_block" && rand() < 0.35
        ? {
            type: "policy_block",
            message: "Keel Guard blocked the hand-off after a synthetic policy check.",
          }
        : undefined;
    push(
      "agent.handoff",
      rootInvoke,
      int(40, 120),
      [
        attr("session.id", sessionId),
        attr("agent.name", "harbor-master"),
        attr("handoff.from", "harbor-master"),
        attr("handoff.to", primary),
      ],
      handoffError,
    );
    worker = primary;
    workerParent = push(
      "agent.invoke",
      rootId,
      int(70, 160),
      [
        attr("session.id", sessionId),
        attr("agent.name", worker),
        attr("gen_ai.request.model", model),
      ],
    );
  }

  const toolCount = int(1, 4);
  for (let i = 0; i < toolCount; i += 1) {
    const tool = pick(TOOLS[worker]);
    const timeout = failureKind === "tool_timeout" && i === toolCount - 1;
    push(
      "tool.call",
      workerParent,
      timeout ? int(2400, 4200) : int(60, 780),
      [
        attr("session.id", sessionId),
        attr("agent.name", worker),
        attr("tool.name", tool),
      ],
      timeout
        ? {
            type: "tool_timeout",
            message: `${tool} exceeded the synthetic 2.4s tool budget.`,
          }
        : undefined,
      "CLIENT",
    );
  }

  if (rand() < 0.22 && worker !== "keel-guard") {
    push(
      "agent.handoff",
      workerParent,
      int(35, 90),
      [
        attr("session.id", sessionId),
        attr("agent.name", worker),
        attr("handoff.from", worker),
        attr("handoff.to", "keel-guard"),
      ],
    );
    const guardId = push(
      "agent.invoke",
      rootId,
      int(60, 140),
      [
        attr("session.id", sessionId),
        attr("agent.name", "keel-guard"),
        attr("gen_ai.request.model", "harbor-reason"),
      ],
    );
    const guardIn = int(300, 900);
    const guardOut = int(70, 240);
    push(
      "gen_ai.chat",
      guardId,
      int(240, 900),
      [
        attr("session.id", sessionId),
        attr("agent.name", "keel-guard"),
        attr("gen_ai.operation.name", "chat"),
        attr("gen_ai.request.model", "harbor-reason"),
        attr("gen_ai.usage.input_tokens", guardIn),
        attr("gen_ai.usage.output_tokens", guardOut),
        attr(
          "gen_ai.usage.cost_usd",
          Number(estimateCostUsd("harbor-reason", guardIn, guardOut).toFixed(6)),
        ),
      ],
      undefined,
      "CLIENT",
    );
    const blocked = failureKind === "policy_block";
    push(
      "tool.call",
      guardId,
      int(80, 420),
      [
        attr("session.id", sessionId),
        attr("agent.name", "keel-guard"),
        attr("tool.name", "search_policy"),
      ],
      blocked
        ? {
            type: "policy_block",
            message: "Synthetic policy pack rejected the requested cargo class.",
          }
        : undefined,
      "CLIENT",
    );
  }

  const evalName = pick(EVALS);
  const evalFailed =
    failureKind === "eval_regression" || (failureKind !== null && rand() < 0.45);
  push(
    "eval.run",
    rootId,
    int(50, 180),
    [
      attr("session.id", sessionId),
      attr("agent.name", worker),
      attr("eval.name", evalName),
      attr("eval.passed", !evalFailed),
      attr("eval.score", evalFailed ? Number((rand() * 0.45).toFixed(2)) : Number((0.72 + rand() * 0.27).toFixed(2))),
    ],
    evalFailed
      ? {
          type: "eval_regression",
          message: `${evalName} missed the synthetic acceptance bar.`,
        }
      : undefined,
  );

  const lastEnd = Math.max(
    ...spans.map((item) => Number(item.endTimeUnixNano) / 1_000_000),
  );
  const root = spans[0];
  root.endTimeUnixNano = nano(lastEnd + int(20, 80));
  if (spans.some((item) => item.status.code === "STATUS_CODE_ERROR")) {
    const firstError = spans.find((item) => item.status.code === "STATUS_CODE_ERROR");
    root.status = {
      code: "STATUS_CODE_ERROR",
      message: firstError?.status.message,
    };
    if (firstError) {
      const errorType = firstError.attributes.find((item) => item.key === "error.type");
      if (errorType) root.attributes.push(errorType);
    }
  }

  return spans;
}

function main(): void {
  const outPath = path.resolve(process.cwd(), "data/traces.jsonl");
  mkdirSync(path.dirname(outPath), { recursive: true });
  const lines: string[] = [];
  for (let i = 0; i < SESSION_COUNT; i += 1) {
    for (const item of generateSession(i)) {
      lines.push(JSON.stringify(item));
    }
  }
  writeFileSync(outPath, `${lines.join("\n")}\n`, "utf8");
  process.stdout.write(
    `Wrote ${SESSION_COUNT} synthetic Northline Harbor sessions to data/traces.jsonl\n`,
  );
}

main();
