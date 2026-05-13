# URL Health Checker — Effect TS Practice App

## Goal

Concurrently ping a list of URLs with GET requests, apply retry logic, measure response times, and produce a pass/fail summary — built entirely with Effect TS patterns.

---

## Concepts Exercised

| Concept | Where |
|---|---|
| `Schema` — structs, unions, tagged unions | Types and config validation |
| `Effect` — gen, succeed, fail, tryPromise | All program logic |
| `Effect.forEach` + `{ concurrency: "unbounded" }` | Concurrent URL checking |
| `Schedule.exponential` + `recurs` + `jittered` | Retry policy for transient failures |
| `Effect.timeout` | Deadline per URL check |
| `Effect.catchAll` / `Effect.catchTag` | Typed error recovery |
| `Effect.annotateLogs` | Structured logging per check |
| `FetchHttpClient` + `Layer` | Effect-native HTTP + DI |
| `Effect.clock` / `Clock` | Wall-clock timing without side effects |
| `NodeRuntime.runMain` | Scoped effect execution |
| `Config` | Type-safe config loading (stretch) |

---

## Plan

### 1. `src/types.ts` — Schemas

- `HealthCheckResult` — tagged union via `Schema.Union` with `_tag: Schema.Literal`:
  - `Success { _tag, url, status (number), responseTimeMs (number) }`
  - `Failure { _tag, url, error (string) }`
- `CheckReport` — struct: `{ total, passed, failed, results[] }`

### 2. `src/checker.ts` — Core logic

- `checkUrl(url: string): Effect<HealthCheckResult>`
  - GET via `HttpClient`
  - `Effect.timeout("10 seconds")`
  - `Effect.retry(Schedule.exponential("200 millis") + Schedule.recurs(2))`
  - Duration measured via `Clock.currentTimeMillis`
  - `Effect.annotateLogs("url", url)` for structured logging
  - `Effect.catchAll` to convert any error into `Failure` variant
- `collectResults(urls: string[]): Effect<CheckReport>`
  - `Effect.forEach(urls, checkUrl, { concurrency: "unbounded" })`
  - Aggregate results into report

### 3. `src/main.ts` — Entry point

- Provide `FetchHttpClient.layer`
- `NodeRuntime.runMain`

### 4. (Stretch) Config layer

- Read URL list from a JSON config file using `Config` + `Schema`
- Load with `ConfigProvider.fromJson`

---

## Dependencies

```bash
bun add @effect/platform
```

For Node runtime (needed for `NodeRuntime.runMain`):

```bash
bun add @effect/platform-node
```

---

## File structure

```
src/
  types.ts    — Schemas
  checker.ts  — Core logic
  main.ts     — Entry point
plan.md       — This file
```

---

## Run

```bash
bun run src/main.ts
```
