# Contributing

Thanks for helping improve Harborlight. This project is a read-only dashboard over synthetic Northline Harbor traces.

## Setup

```bash
npm install
npm run generate
npm run dev
```

Open `http://localhost:3000`.

`data/traces.jsonl` is committed. Run `npm run generate` when you need to rewrite the synthetic file from the fixed seed.

## Checks

Run these before opening a pull request:

```bash
npm run lint
npm run typecheck
npm test
npx playwright install chromium
npm run test:e2e
```

GitHub Actions runs the same lint, typecheck, unit, and end-to-end checks on pull requests.

## Pull requests

1. Keep changes focused and describe what the code actually does.
2. Use synthetic traces only. Do not add real customer, employer, or production data.
3. Keep `TRACES_PATH` reads inside the project directory.
4. Update tests when parsing, metrics, filters, or UI behavior changes.
5. Fill in the pull request template.

## Issues

Use the bug report or feature request templates. Include steps, expected behavior, and screenshots when they help. Do not paste secrets or real telemetry.
