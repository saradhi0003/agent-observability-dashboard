# Harborlight

[![One-page overview](docs/one-pager.png)](docs/one-pager.png)

Harborlight is a read-only Next.js dashboard that turns OpenTelemetry-style agent traces into session, latency, cost, hand-off, and eval views for a fictional logistics fleet.

[![CI](https://github.com/saradhi0003/agent-observability-dashboard/actions/workflows/ci.yml/badge.svg)](https://github.com/saradhi0003/agent-observability-dashboard/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-teal.svg)](LICENSE)
[![Next.js 15](https://img.shields.io/badge/Next.js-15-black.svg)](https://nextjs.org)

## Problem

Agent platforms emit nested spans for model calls, tools, hand-offs, and evals, but those JSONL traces are hard to scan when you need p50/p95 latency, token cost, and failure causes in one place.

## Architecture

```mermaid
flowchart LR
  G[scripts/generate-traces.ts] --> J[data/traces.jsonl]
  J --> P[parse JSONL spans]
  P --> C[session catalog]
  C --> M[p50 p95 cost evals]
  M --> UI[Next.js App Router]
  UI --> O[Overview]
  UI --> S[Sessions]
  UI --> T[Trace waterfall]
  UI --> F[Failures]
```

Key decisions:

1. **JSONL is the source of truth.** The generator writes OpenTelemetry-style spans, and the app parses that file at request time.
2. **Sessions are derived, not stored.** Spans are grouped by `traceId`, then rolled into duration, tokens, cost, tools, hand-offs, and evals.
3. **Filters live in the URL.** Agent, status, model, date, and search stay shareable and work without client state.
4. **The dashboard is read-only.** `TRACES_PATH` is resolved inside the project directory, and the UI never writes traces.
5. **Synthetic Northline Harbor data only.** Agents, models, bookings, and errors are fictional and regenerated from a fixed seed.

## Quickstart

```bash
npm install
npm run generate
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Copy `.env.example` to `.env.local` if you want to point `TRACES_PATH` at another JSONL file inside the repo.

Useful routes:

- `/` overview with p50/p95, cost, evals, and hand-offs
- `/sessions` filterable session table
- `/traces/[traceId]` span waterfall
- `/failures` error and eval-miss view
- `/tools` and `/handoffs` breakdowns

## Tests

```bash
npm test
npx playwright install chromium
npm run test:e2e
```

Vitest covers parsing, percentiles, filters, path guards, and dashboard components. Playwright covers overview metrics, agent filters, the trace waterfall, and the failure view.

## Demo

Live demo: [https://snappy-laurel-4hqpwxa.tmp.now](https://snappy-laurel-4hqpwxa.tmp.now)

This anonymous Vercel preview is public and uses the committed synthetic traces. A lasting Grok Build publish is proposed as `harborlight-1f3f` and goes live after it is confirmed.

![Harborlight overview with latency, cost, eval, and session panels](docs/dashboard.png)

## Security and guardrails

- All traces are synthetic and describe the fictional company Northline Harbor.
- No API keys, customer records, or live model calls are required.
- Configuration is limited to `TRACES_PATH`, documented in `.env.example`.
- Trace file reads are constrained to the project directory.
- The UI escapes rendered text through React and does not execute trace contents.

## License

MIT. See [LICENSE](LICENSE).
