# Agent Observability: see what your agents did

A read-only dashboard that turns agent traces into sessions, response times, cost, hand-offs and eval results.

Built by Raghu Ramaraju · [github.com/saradhi0003](https://github.com/saradhi0003)

Fictional data · personal project

Visual one-pager: [one-pager.png](one-pager.png) · HTML: [one-pager.html](one-pager.html)

## What it is

Harborlight is a dashboard for a fictional logistics fleet's AI agents. It reads OpenTelemetry-style trace files and shows what each agent session did, how long it took and what it cost.

## The idea

Agent traces are nested and hard to scan. Harborlight groups those spans into sessions so latency, cost, hand-offs, failures, and eval results can be reviewed in one read-only view.

## How it works

1. **Generate.** A generator writes synthetic agent traces.
2. **Group.** Spans are grouped into sessions.
3. **Measure.** Latency, tokens, cost, tools and evals are rolled up.
4. **Explore.** Filter and drill into a timeline of each step.

## Key features

- **Session view.** Each conversation with its steps and outcome.
- **Latency.** p50 and p95 response times.
- **Cost.** Token use and estimated cost.
- **Hand-offs.** Where agents passed work to each other.
- **Evals.** Pass rates per agent.
- **Shareable filters.** Filters live in the URL.

## Tech stack

- Next.js
- TypeScript
- OpenTelemetry-style JSONL
- Vitest

## Demo

Live demo: coming soon

The overview screenshot is in [dashboard.png](dashboard.png). Run the app locally with the commands in the [README](../README.md).

## Live vs next

**Live today**

- Dashboard with tests and build

**Next**

- Hosted public demo
