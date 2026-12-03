# Data Model: Walking Skeleton

**Date**: 2026-12-03 | **Plan**: [plan.md](plan.md) | **Research**: [research.md](research.md)

The sample dataset is one fixed JSON file, `src/data/sample-usage.json`, imported at build time. Its shape is chosen so features 2 to 4 reuse it without change: feature 2 counts active people per day and lists people, feature 3 sums requests and spend by person and by model over a date range, and feature 4 builds the same structure from a CSV.

Name provenance is marked in every table: **Cursor** means the name appears in Cursor's published Admin API documentation (verified 2026-12-03, see research.md section 4); **ours** means we could not verify a Cursor name and chose one.

## Dataset

```text
{
  "people":  Person[],          // ours: list wrapper
  "records": DailyUsageRecord[] // ours: list wrapper
}
```

### Person

| Field | Type | Provenance | Notes |
|-------|------|------------|-------|
| `userId` | number | Cursor (`daily-usage-data`) | Unique within the file. Sample values 1001 to 1012. |
| `name` | string | Cursor (`spend`, display name) | Clearly fictional: `Sample user 01` to `Sample user 12`. |

No `email` field, on purpose: the repository is public and real exports contain emails. Nothing in the app needs one.

### DailyUsageRecord

One record per person per day, including days with no activity (like Cursor's paginated daily-usage response, which returns inactive members with zeros). 12 people x 30 days = 360 records.

| Field | Type | Provenance | Notes |
|-------|------|------------|-------|
| `userId` | number | Cursor (`daily-usage-data`) | Must match a `people[].userId`. |
| `day` | string | Cursor (`daily-usage-data`) | ISO date `YYYY-MM-DD`, UTC calendar day, no time zone conversion anywhere in the app. |
| `requests` | number (integer, >= 0) | ours | Number of requests that day. Cursor has no single total: it exposes `composerRequests`, `chatRequests`, `agentRequests` and event rows. We define it as the number of usage events that day. A person is active on a day when `requests > 0`. |
| `chargedCents` | number (>= 0, may be fractional) | Cursor (`filtered-usage-events`, per event) | Total charged that day in US cents: the sum over the day's events. Cursor reports it per event; the per-day sum is ours. |
| `models` | ModelUsage[] | ours | Breakdown of the day by model. Empty array when nothing happened. |

### ModelUsage

| Field | Type | Provenance | Notes |
|-------|------|------------|-------|
| `model` | string | Cursor (`filtered-usage-events`) | Model identifier. Sample values: `claude-sonnet-4.5` and `claude-4-sonnet-thinking` (spellings seen in Cursor's documentation) and `sample-model-c`, `sample-model-d` (synthetic labels). |
| `requests` | number (integer, >= 0) | ours | Requests that day for this model. |
| `chargedCents` | number (>= 0) | Cursor (`filtered-usage-events`, per event) | Cents charged that day for this model. |

### Invariants (asserted by unit tests)

1. `people` has exactly 12 entries with unique `userId`; every record's `userId` is in `people`.
2. `records` has exactly one record per (`userId`, `day`) for every one of the 30 days from `2026-11-01` to `2026-11-30` inclusive: 360 records.
3. For each record, the sum of `models[].requests` equals `requests` and the sum of `models[].chargedCents` equals `chargedCents` (compare with a small tolerance for fractional cents).
4. Exactly 2 people have `requests === 0` on every day; exactly 10 have `requests > 0` on at least one day. These are the spec's FR-002 and FR-005 numbers.
5. At least one of the 2 inactive people has `chargedCents > 0` on some day, so the dataset itself proves the rule that spend alone does not make a person active (spec edge case).
6. No field contains an email address (no value matches `@`), and every `name` starts with `Sample user`.

## Derived values (computed in `src/usage.ts`, never stored)

| Name | Definition |
|------|------------|
| Active users | Count of distinct `userId` in `records` with `requests > 0` on at least one record. For the sample: 10. |
| Date range | Smallest and largest `day` in `records`, inclusive. For the sample: `2026-11-01` and `2026-11-30`. |
| Range label | `"D Mon YYYY – D Mon YYYY"`: day without a leading zero, three-letter English month (`Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec`), en dash (U+2013) with a space on each side. Built by splitting the `YYYY-MM-DD` strings, not through `Date`, so there is no time-zone shift. Sample: `1 Nov 2026 – 30 Nov 2026`. |

### Summary result (what the page renders)

```text
Summary =
  | { status: "ok",    activeUsers: number, rangeLabel: string }
  | { status: "empty" }
```

`summarize(dataset)` returns `empty` when `records` is missing or has no entries (FR-009); otherwise `ok`. The dataset is trusted (bundled, committed, invariant-tested), so there is no runtime schema validation in this feature. Feature 4 validates untrusted CSV input at its own boundary.

## Generator

`scripts/generate-sample-data.mjs` writes `src/data/sample-usage.json` from a fixed seed, with no dependencies. It is run by hand when the sample changes; its output is committed, and the unit tests above fail if the committed file drifts from the invariants. It must:
- use a seeded pseudo-random function written inline (same output on every run);
- make 2 fixed people inactive, with one of them carrying a small spend-only day;
- give the other 10 people uneven activity (some weekdays only, a few quiet days), with a mix of the four models;
- print nothing real and read no files other than itself.

## Not in this feature

Per-mode counts (`composerRequests`, `chatRequests`, `agentRequests`), `isActive`, token counts, lines of code, `email`, `date` in epoch milliseconds. Later features add them only if a view needs them; adding fields to the optional end of a record does not break this feature.
