# Harborlight

Harborlight is a read-only Next.js dashboard that turns OpenTelemetry-style agent traces into session, latency, cost, hand-off, and eval views for a fictional logistics fleet.

[![CI](https://github.com/saradhi0003/agent-observability-dashboard/actions/workflows/ci.yml/badge.svg)](https://github.com/saradhi0003/agent-observability-dashboard/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-teal.svg)](LICENSE)
![Demo: coming soon](https://img.shields.io/badge/demo-coming%20soon-lightgrey.svg)

## Demo

Live demo: coming soon

<!-- walkthrough: pending real-app recording -->

![Harborlight overview with latency, cost, eval, and session panels](docs/dashboard.png)

## The idea / problem

Agent platforms emit nested spans for model calls, tools, hand-offs, and evals. Those JSONL traces are hard to scan when you need p50/p95 latency, token cost, failure causes, and eval results in one place.

Harborlight reads a local OpenTelemetry-style JSONL file, groups spans into sessions, and shows fleet health for the fictional company Northline Harbor. The dashboard is read-only: it never writes traces and never calls a live model.

## Architecture

```mermaid
flowchart LR
  G[scripts/generate-traces.ts] --> J[data/traces.jsonl]
  J --> L[src/lib/load.ts]
  L --> P[src/lib/parse.ts]
  P --> C[src/lib/catalog.ts]
  C --> Q[src/lib/query.ts]
  Q --> F[src/lib/filters.ts]
  Q --> M[src/lib/metrics.ts]
  Q --> UI[Next.js App Router]
  UI --> O["/ overview"]
  UI --> S["/sessions"]
  UI --> T["/traces/traceId"]
  UI --> Fail["/failures"]
  UI --> Tools["/tools"]
  UI --> H["/handoffs"]
```

Key decisions:

1. **JSONL is the source of truth.** `scripts/generate-traces.ts` writes OpenTelemetry-style spans to `data/traces.jsonl`. `src/lib/load.ts` reads that file, or another path from `TRACES_PATH` that stays inside the project directory.
2. **Sessions are derived, not stored.** `src/lib/parse.ts` accepts JSONL spans, including OpenTelemetry attribute arrays. `src/lib/catalog.ts` groups spans by `traceId` and rolls each group into duration, tokens, cost, tools, hand-offs, and evals.
3. **Filters live in the URL.** Agent, status, model, date range, and search are query parameters, so a filtered view is shareable and works without client state.
4. **The dashboard is read-only.** Pages load traces on the server. The UI never writes traces.
5. **Synthetic Northline Harbor data only.** Agents, models, bookings, and errors are fictional and regenerated from a fixed seed.

## Features

- **Overview (`/`)** — session count, p50 and p95 latency, token cost, eval pass rate, failure count, latency-by-day and cost-by-day charts, eval pass rate by owning agent, hand-off pairs, and recent sessions.
- **Sessions (`/sessions`)** — filterable table of derived sessions. Each row links to the trace waterfall.
- **Trace waterfall (`/traces/[traceId]`)** — nested agent, model, tool, hand-off, and eval spans, plus duration, cost, tokens, eval result, and the first error message when a session failed.
- **Failures (`/failures`)** — failed sessions, failure rate, eval misses, failures by type, and owning agents with failures.
- **Tools (`/tools`)** — call volume, failure share, p50, and p95 for each tool name in the traces.
- **Hand-offs (`/handoffs`)** — from/to matrix of `agent.handoff` spans.
- **Shareable filters** — agent, status, model, from/to dates, and search over session id, trace id, agent, model, and error text.
- **Synthetic generator** — `npm run generate` writes 120 Northline Harbor sessions with a fixed seed.

## Quickstart

```bash
npm install
npm run generate
npm run dev
```

Open `http://localhost:3000`. `data/traces.jsonl` is already committed, so `npm run generate` is optional unless you want to rewrite the synthetic file. Copy `.env.example` to `.env.local` if you want to point `TRACES_PATH` at another JSONL file inside the repo.

Useful routes:

- `/` overview with p50/p95, cost, evals, and hand-offs
- `/sessions` filterable session table
- `/traces/[traceId]` span waterfall
- `/failures` error and eval-miss view
- `/tools` and `/handoffs` breakdowns

Production build:

```bash
npm run build
npm start
```

## Tech stack

- Next.js 15 App Router and React 19
- TypeScript
- Tailwind CSS 4
- OpenTelemetry-style JSONL traces
- Vitest and Testing Library
- Playwright
- ESLint (`eslint-config-next`)

## Testing

```bash
npm run lint
npm run typecheck
npm test
npx playwright install chromium
npm run test:e2e
```

Vitest covers JSONL parsing, session grouping, percentiles, filters, the `TRACES_PATH` project-directory guard, waterfall layout, and dashboard components. Playwright covers overview metrics, agent filters, the trace waterfall, and the failure view. GitHub Actions runs lint, typecheck, Vitest, and Playwright on pushes to `main` and on pull requests.

## Security and privacy

- All traces are synthetic and describe the fictional company Northline Harbor.
- No API keys, customer records, or live model calls are required.
- Configuration is limited to `TRACES_PATH`, documented in `.env.example`.
- Trace file reads are constrained to the project directory.
- The UI renders trace text through React and does not execute trace contents.
- Do not load real customer, employer, or production telemetry into this demo.

See [SECURITY.md](SECURITY.md) for reporting.

## Roadmap

Live today:

- Dashboard with tests, lint, typecheck, and production build
- Synthetic Northline Harbor traces committed in `data/traces.jsonl`

Next:

- Hosted public demo
- Walkthrough recording of the running app

## One-pager

- Markdown: [docs/ONE-PAGER.md](docs/ONE-PAGER.md)
- Visual: [docs/one-pager.png](docs/one-pager.png)
- HTML source: [docs/one-pager.html](docs/one-pager.html)

## License

MIT. See [LICENSE](LICENSE).
