import { Schema } from "effect";

const UrlSchema = Schema.String;

const SuccessResult = Schema.TaggedStruct("success", {
    url: UrlSchema,
    status: Schema.Number,
    responseTimeMs: Schema.Number
});

const FailureResult = Schema.TaggedStruct("failure", {
    url: UrlSchema,
    error: Schema.String
});

export const HealthCheck = Schema.Union(SuccessResult, FailureResult);

export type HealthCheckResult = typeof HealthCheck.Type;


export const CheckReportSchema = Schema.Struct({
    total: Schema.Number,
    passed: Schema.Number,
    failed: Schema.Number,
    results: Schema.Array(HealthCheck)
});

export type CheckReport = typeof CheckReportSchema.Type