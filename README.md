# URL Health Checker — Effect TS

Concurrently pings a list of URLs with GET requests, applies retry logic, measures response times, and produces a pass/fail summary.

Built entirely with [Effect TS](https://effect.website) patterns — `Schema`, `Effect.gen`, `Schedule`, `FetchHttpClient`, `NodeRuntime`.

## Commands

```bash
bun install
bun run src/main.ts
bunx tsc --noEmit
```

## Project structure

```
src/
  types.ts    — Schemas (HealthCheckResult, CheckReport)
  checker.ts  — Core logic (checkUrl, collectResults)
  main.ts     — Entry point
```

## How it works

- **`checkUrl(url)`** — GET request with:
  - Retry: exponential backoff (200ms base) × 2 attempts, jittered
  - Timeout: 10 seconds
  - Tagged error (`HttpError`) on non-2xx status
  - `catchAll` → always succeeds with `Success | Failure` tagged union
  - Structured logging via `Effect.annotateLogs`
- **`collectResults(urls)`** — runs `checkUrl` on all URLs concurrently (`{ concurrency: "unbounded" }`), aggregates into a `CheckReport`
- **`main.ts`** — wires up `FetchHttpClient.layer`, runs via `NodeRuntime.runMain`, outputs pretty-printed JSON using `Schema.parseJson`

## Dependencies

- `effect` — core effect system, schedule, schema, clock
- `@effect/platform` — `HttpClient`, `FetchHttpClient`
- `@effect/platform-node` — `NodeRuntime.runMain`
