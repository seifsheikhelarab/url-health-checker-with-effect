import { Effect, Schedule, Clock, Data } from "effect";
import { HttpClient } from "@effect/platform";
import type { HealthCheckResult, CheckReport } from "./types.js";

class HttpError extends Data.TaggedError("HttpError")<{
    readonly status: number
    readonly message: string
}> {}

export function checkUrl(url: string, options?: { timeout?: Duration.DurationInput; retries?: number }) {
    const timeout = options?.timeout ?? "10 seconds";
    const retries = options?.retries ?? 2;

    return Effect.gen(function* () {
        const startTime = yield* Clock.currentTimeMillis;

        const response = yield* HttpClient.get(url).pipe(
            Effect.retry({
                times: retries,
                schedule: Schedule.exponential("200 millis").pipe(Schedule.jittered)
            }),
            Effect.timeout(timeout)
        )

        const endTime = yield* Clock.currentTimeMillis;

        yield* response.text

        if (response.status >= 400) {
            return yield* new HttpError({ status: response.status, message: `HTTP ${response.status}` })
        }

        return {
            _tag: "success" as const,
            url,
            status: response.status,
            responseTimeMs: endTime - startTime
        } as HealthCheckResult
    }).pipe(
        Effect.annotateLogs("url", url),
        Effect.catchAll((error) =>
            Effect.succeed({
                _tag: "failure" as const,
                url,
                error: String(error)
            } as HealthCheckResult)
        )
    )
}

export function collectResults(urls: string[]) {
    return Effect.forEach(urls, checkUrl, { concurrency: "unbounded" }).pipe(
        Effect.map((results) => ({
            total: results.length,
            passed: results.filter((r) => r._tag === "success").length,
            failed: results.filter((r) => r._tag === "failure").length,
            results
        } as CheckReport))
    )
}