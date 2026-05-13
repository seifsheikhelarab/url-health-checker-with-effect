import { Effect, Console, Schema } from "effect"
import { FetchHttpClient } from "@effect/platform"
import { NodeRuntime } from "@effect/platform-node"
import { collectResults } from "./checker.js"
import { CheckReportSchema } from "./types.js"

const urls = [
    "https://httpbin.org/status/200",
    "https://httpbin.org/status/500",
    "https://httpbin.org/delay/15",
    "https://example.com"
]

const program = Effect.gen(function* () {
    const report = yield* collectResults(urls)
    const json = yield* Schema.encode(Schema.parseJson(CheckReportSchema, { space: 2 }))(report)
    yield* Console.log(json)
})

NodeRuntime.runMain(program.pipe(Effect.provide(FetchHttpClient.layer)))
