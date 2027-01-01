# Security Policy

## Scope

Harborlight is a read-only demo dashboard. It loads synthetic OpenTelemetry-style traces for the fictional company Northline Harbor. It does not require API keys, customer records, or live model calls.

This repository is sample and synthetic data only. Do not attach real customer, employer, or production telemetry to issues or pull requests.

## Supported versions

Security fixes are applied on the default branch.

## Reporting a vulnerability

Report suspected vulnerabilities through [GitHub Issues](https://github.com/saradhi0003/agent-observability-dashboard/issues) for this repository.

Include:

- A short description of the issue
- Steps to reproduce with synthetic data
- The affected file or route, if known

Do not include secrets, credentials, personal data, or real trace payloads.

## Guardrails in this project

- `TRACES_PATH` is resolved inside the project directory. Paths that escape that directory are rejected.
- The UI is read-only and does not write traces.
- Trace text is rendered through React and is not executed.
