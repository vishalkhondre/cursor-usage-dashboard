# Research: Walking Skeleton

**Date**: 2026-12-03 | **Plan**: [plan.md](plan.md)

All Technical Context unknowns are resolved below. Package versions and action versions were read from the npm registry and GitHub releases on 2026-12-03. Cursor's field names were read from Cursor's published Admin API documentation (`https://cursor.com/docs/account/teams/admin-api`, fetched 2026-12-03). No real data and no API key were used.

## 1. Dependencies (Ponytail: justify every one)

| Package | Kind | Why it is needed | Cheaper option rejected |
|---------|------|------------------|-------------------------|
| `react`, `react-dom` | runtime | Required by the constitution. `react-dom` also provides `react-dom/server`, used in unit tests to render the page to a string. | None; constitution fixes the stack. |
| `vite` | dev | Required by the constitution; dev server, production build, `vite preview` for the end-to-end test. | None. |
| `typescript` | dev | Required by the constitution; `tsc --noEmit` is the type check (Vite itself does not type-check). | None. |
| `@types/react`, `@types/react-dom` | dev | Type declarations for React under strict TypeScript. | `any` typings; rejected, they hide mistakes in the one logic file. |
| `vitest` | dev | Required by the constitution (unit tests). Reads `vite.config.ts`, so no second config. | None. |
| `@playwright/test` | dev | Required by the constitution (one end-to-end test). | None. |
| `@types/node` (22.x, to match the Node 22 runtime) | dev | Added at the implement stage on the owner's approval of Ponytail review finding 1 (PR #5). `playwright.config.ts` reads `process.env.CI`, so type-checking it needs Node's types. Type-checking `e2e/` and `playwright.config.ts` in `npm run typecheck` means mistakes in the test code fail the type check and CI instead of only showing up at run time. | Leaving the two files out of the type check (the original plan); rejected by the owner because a type error in the test or its config went unreported. |

Deliberately not added:
- `@vitejs/plugin-react`: only adds Fast Refresh and Babel options. A prototype on 2026-12-03 showed Vite 8 builds `.tsx` with `"jsx": "react-jsx"` in `tsconfig.json` and no plugin. Add it later only if hot reload is wanted; that would be its own justified change.
- `jsdom` and `@testing-library/react`: the page is static, so rendering to a string with `react-dom/server` and asserting on the text is enough. Real browser behaviour is covered by the Playwright test.
- Router, state library, UI kit, chart library, CSS framework, linter, formatter: not needed for one static tile; the owner excluded the first four for this feature explicitly.
- A data-generation library (for example a fake-data package): the generator is about 60 lines with a seeded random function and avoids a dependency.

Versions (registry latest on 2026-12-03): react and react-dom 19.3.1, vite 8.4.1, typescript 7.0.2, vitest 5.1.2, @playwright/test 1.65.2, @types/react 19.3.3, @types/react-dom 19.3.0. Use caret ranges and commit `package-lock.json`; the task stage will install and record the exact resolved versions.

## 2. Node version

- Decision: Node 22.12 or newer; `.nvmrc` = `22`; `engines.node` = `>=22.12.0`; CI uses `node-version-file: .nvmrc`.
- Rationale: Vitest 5.1.2 requires `^22.12.0 || ^24.0.0 || >=26.0.0`; Vite 8.4.1 requires `^20.19.0 || >=22.12.0`; Playwright requires `>=20`. The intersection that also satisfies the constitution (20.19+ or 22.12+) is 22.12+.
- Alternatives: Node 20.19 (rejected: Vitest 5 does not support it); pin an older Vitest (rejected: older tooling for no benefit).
- This sandbox ran Node 22.23.5 when the plan was written; that is inside the range.

## 3. Base path for GitHub Pages

- Decision: constant `base: '/cursor-usage-dashboard/'` in `vite.config.ts`.
- Rationale: A project site is served from `/<repository-name>/`. A constant is one line, needs no `process.env` (so no `@types/node`), and means dev, preview, the Playwright run and the deployed site all use the same path, so the end-to-end test checks the exact artifact that is published.
- Alternatives: (a) `vite build --base=/${{ github.event.repository.name }}/` in CI: keeps the repo name out of the code, but the tested build differs from the local one and the end-to-end test would need a path switch; (b) `base: './'` (relative): works at any path, but breaks deep links later when a router appears and makes the tested path ambiguous; (c) `actions/configure-pages` output: adds an action and a step to learn a value that never changes.
- Cost: renaming the repository or adding a custom domain needs a one-line change.

## 4. Cursor field names (verification)

Source: Cursor Admin API documentation, sections "Get daily usage data" (`POST /teams/daily-usage-data`), "Get spending data" (`POST /teams/spend`) and "Get usage events data" (`POST /teams/filtered-usage-events`).

Verified in that documentation:

| Name | Where it appears | Type and meaning |
|------|------------------|------------------|
| `userId` | daily-usage-data | number, unique user identifier |
| `day` | daily-usage-data | string, ISO date such as `2024-03-18` |
| `date` | daily-usage-data | number, epoch milliseconds (not used by this dataset) |
| `isActive` | daily-usage-data, only with pagination | boolean, activity on that day |
| `composerRequests`, `chatRequests`, `agentRequests` | daily-usage-data | numbers, requests by mode |
| `mostUsedModel` | daily-usage-data | string or null, most used model that day |
| `subscriptionIncludedReqs`, `usageBasedReqs`, `apiKeyReqs` | daily-usage-data | numbers, raw usage-event counts by billing type; the docs say they are not billable request units |
| `name` | spend | string, display name of the member |
| `spendCents`, `overallSpendCents` | spend | numbers in cents, per billing cycle, per member (not per day) |
| `model` | filtered-usage-events | string, model used for one event |
| `chargedCents` | filtered-usage-events | number in cents, total charged for one event |
| `requestsCosts` | filtered-usage-events | number, cost in request units for one event |
| `timestamp` | filtered-usage-events | string, epoch milliseconds |

Could not be verified, so these names are ours and are labelled as such in `data-model.md`:
- `requests` (our per-day total): the daily-usage API has no single request total, only the per-mode counts above. We define it as the number of usage events that day, which is what summing event rows from `filtered-usage-events` would give.
- `models` (our per-day list of model, requests and charged cents): Cursor offers no per-user-per-day-per-model endpoint, only `mostUsedModel` (one model per day) and per-event `model`. The list is our aggregation of events by day and model.
- `people` and `records` (the file's two top-level lists), `Sample user NN` names, and the whole file layout.
- The sample model identifier strings. The documentation itself is inconsistent: `claude-sonnet-4.5` (daily usage) and `claude-4.5-sonnet` (events) name the same family. The sample uses `claude-sonnet-4.5` and `claude-4-sonnet-thinking` as seen in the docs, plus clearly synthetic labels (see data-model.md). Real exports may use other spellings; feature 4 must not assume one.
- Whether Cursor's dashboard CSV export uses these same column names. Not checked; feature 4's plan must verify against a real header the owner supplies, kept out of the repository.

Deliberately omitted: `email` (present in all three endpoints). The public repository must not hold email addresses, and the sample needs no join key beyond `userId`.

## 5. Why a per-person, per-day, per-model grain

- Feature 2 needs daily active users (count of `requests > 0` by `day`) and a per-user table.
- Feature 3 needs requests and spend by user and by model, with a date-range filter (filter on `day`, sum `requests` and `chargedCents`, group by `userId` or `models[].model`).
- Feature 4 loads the same structure from a CSV.
- Rationale: one record per person per day mirrors the daily-usage API's grain, so the sample looks like what real data looks like. The nested `models` list adds the model mix without a second table. Spend is carried per day in the same `chargedCents` name Cursor uses on events.

## 6. Test approach

- Decision: Vitest in the node environment for `usage.ts` and for `App` rendered with `renderToString`; one Playwright test in Chromium.
- Rationale: covers FR-005, FR-006, FR-009 and the dataset invariants without a DOM library; the browser test covers title, tile, label, phone-width layout and load time in a real browser. The throttling uses Playwright's `newCDPSession` (Chromium only, which is the only browser in this plan), so no performance or accessibility package is added. Alternatives rejected: Lighthouse and `@axe-core/playwright` (new dependencies; the constitution's Ponytail rule and the owner's instruction say none for this feature).
- Alternatives: jsdom plus Testing Library (rejected, two more dependencies for one static component); Playwright component testing (rejected, experimental and heavier).
- FR-009 (as amended by the owner on 2026-12-03): the dataset stays a bundled static import, so it cannot fail to load at runtime; a build problem is a build failure, not a page state. The only failure case in this feature is a dataset with no records, which `summarize()` reports as "empty" and the page renders as the message. A dataset that cannot be loaded applies once data comes from outside the bundle, in feature 4, whose plan must define that state.

## 7. Deployment workflow

- Decision: the official Pages pattern: `upload-pages-artifact` then `deploy-pages` in a separate job with `environment: github-pages`, `pages: write` and `id-token: write`, concurrency group `pages` without cancelling in-progress deploys.
- Rationale: it is GitHub's documented path, needs no tokens or secrets, and the separate job keeps write permissions away from the build and test steps.
- Alternatives: a `gh-pages` branch with a push action (rejected: needs `contents: write` and a third-party action, and puts build output in git history).
- Versions (latest on 2026-12-03): `actions/checkout` v7.0.1, `actions/setup-node` v7.2.0, `actions/upload-pages-artifact` v5.0.0, `actions/deploy-pages` v5.0.1. Pin by major version.
- Observation: the repository had no Pages site at planning time (Pages API returned 404), which is why enabling it is a manual step.

## 8. Layout and styling

- Plain CSS in one file, `src/styles.css`, imported from `main.tsx`. System font stack, single column, `max-width` container, `overflow-wrap` for long text, no fixed widths, so 360 px wide needs no media query.
- The tile is a labelled region (`<section aria-labelledby>`); the "Sample data" label is a visible text banner above it, not a colour or icon alone.
