# Tasks: Walking Skeleton

**Input**: Design documents from `/specs/001-walking-skeleton/` (plan.md, spec.md, data-model.md, contracts/page-contract.md, research.md, quickstart.md)

**Prerequisites**: plan.md and spec.md approved and merged (they are).

**Tests**: Required by the constitution (principle III) and by the plan. Each test task sits directly after the code task it covers. A feature is not done until the tests exist and pass, and the implementation pull request must state which commands were actually run.

**Organization**: The spec has one user story (US1), so the phases are Setup, Foundational (the dataset), US1, and Polish. Every task ends with `Covers:` naming the FR or SC it traces to. "(enabler)" means the task builds tooling that a covered requirement depends on rather than satisfying the requirement by itself.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependency on an unfinished task).
- **[US1]**: Belongs to User Story 1.
- All paths are relative to the repository root. Do not add any dependency beyond those listed in plan.md Technical Context (Ponytail). Use only synthetic data (constitution IV).

## Phase 1: Setup

**Purpose**: Tooling, so that `npm ci`, `npm run typecheck`, `npm test` and `npm run build` exist and run.

- [X] T001 Create `.nvmrc` containing `22` and `package.json` (`private`, `type: module`, `engines.node` `>=22.12.0`, scripts `dev` = `vite`, `build` = `vite build`, `preview` = `vite preview`, `typecheck` = `tsc --noEmit`, `test` = `vitest run`, `test:e2e` = `vite build && playwright test`). Install exactly these packages, no others: runtime `react`, `react-dom`; dev `vite`, `typescript`, `@types/react`, `@types/react-dom`, `vitest`, `@playwright/test`, and (added after the PR #5 review) `@types/node` (caret ranges, latest majors per research.md section 1). Commit the resulting `package-lock.json`. Covers: FR-008 (enabler; static build and Node version per plan.md "Node version").
- [X] T002 Create `tsconfig.json` (strict, `jsx` `react-jsx`, `moduleResolution` `bundler`, `resolveJsonModule`, `noEmit`, `types` `["vite/client"]`, `include` `src`, `vite.config.ts`, `e2e` and `playwright.config.ts`; `types` is `["vite/client", "node"]`; amended after the Ponytail review of PR #5, see plan.md "Amendment at implement stage") and `vite.config.ts` (import `defineConfig` from `vitest/config`; `base: '/cursor-usage-dashboard/'`; `test.include` = `['src/**/*.test.{ts,tsx}']` so Vitest never picks up the Playwright spec). Do not add `@vitejs/plugin-react`. Covers: FR-008 (enabler; plan.md "Base path for the Pages URL").

---

## Phase 2: Foundational (the shared dataset)

**Purpose**: The bundled synthetic dataset and its types. US1 needs both; features 2 to 4 reuse them.

- [X] T003 [P] Create `src/usage.ts` containing only the types from data-model.md: `Person` (`userId`, `name`), `ModelUsage` (`model`, `requests`, `chargedCents`), `DailyUsageRecord` (`userId`, `day`, `requests`, `chargedCents`, `models`), `Dataset` (`people`, `records`) and the `Summary` result type (`ok` with `activeUsers` and `rangeLabel`, or `empty`). Cite data-model.md for each field: `Person.userId`, `Person.name`, `DailyUsageRecord.userId`, `DailyUsageRecord.day`, `DailyUsageRecord.requests`, `DailyUsageRecord.chargedCents`, `DailyUsageRecord.models`, `ModelUsage.model`, `ModelUsage.requests`, `ModelUsage.chargedCents`. No email field. Covers: FR-002.
- [X] T004 [P] Create `scripts/generate-sample-data.mjs` (Node only, no dependencies, inline seeded pseudo-random function so output is identical on every run) that writes `src/data/sample-usage.json`: 12 people `Sample user 01` to `Sample user 12` with `userId` 1001 to 1012 (`Person.userId`, `Person.name`); one `DailyUsageRecord` per person for every day `2026-11-01` to `2026-11-30` (`DailyUsageRecord.userId`, `DailyUsageRecord.day`), 360 records; exactly 2 fixed people with `requests` 0 on every day, one of them with `chargedCents` above 0 on at least one day (spend alone must not make them active); the other 10 with uneven activity (weekdays mostly, some quiet days); `models` per record using `claude-sonnet-4.5`, `claude-4-sonnet-thinking`, `sample-model-c`, `sample-model-d` (`ModelUsage.model`), with `ModelUsage.requests` summing to `DailyUsageRecord.requests` and `ModelUsage.chargedCents` summing to `DailyUsageRecord.chargedCents`; all counts integers at or above 0 and all cents at or above 0 (`DailyUsageRecord.requests`, `DailyUsageRecord.chargedCents`, `ModelUsage.requests`, `ModelUsage.chargedCents`); `models` empty on zero-activity, zero-spend days (`DailyUsageRecord.models`). Run it once (`node scripts/generate-sample-data.mjs`) and commit the generated `src/data/sample-usage.json`. Covers: FR-002, SC-003.
- [X] T005 Create `src/usage.test.ts` with the dataset invariant tests from data-model.md (imports `src/data/sample-usage.json`): 12 unique `Person.userId`; every `DailyUsageRecord.userId` is a known person; exactly one record per (`userId`, `day`) for each of the 30 days `2026-11-01` to `2026-11-30` (360 records, `DailyUsageRecord.day` matches `YYYY-MM-DD`); per record, `ModelUsage.requests` and `ModelUsage.chargedCents` sum to the record's `requests` and `chargedCents` (small tolerance for fractional cents); exactly 2 people have `requests` 0 on every day and 10 have `requests` above 0 on at least one day; at least one of the 2 inactive people has `chargedCents` above 0 on some day; no string value in the file contains `@`; every `Person.name` starts with `Sample user`. Run `npm test` and confirm it passes against the T004 output. Depends on T003, T004. Covers: FR-002, FR-005, SC-002, SC-003.

**Checkpoint**: The dataset exists, is typed and its invariants pass.

---

## Phase 3: User Story 1 - See how many people were active in the period (Priority: P1) MVP

**Goal**: The page titled "Cursor usage dashboard" shows one "Active users" tile with 10 users, "1 Nov 2026 – 30 Nov 2026" and a visible "Sample data" label, and is published to GitHub Pages from `main`.

**Independent Test**: Open the built site (`npm run test:e2e`, or the deployed URL after the owner's one-time Pages setup) with no sign-in: title, tile value 10 users, range, "Sample data" label all visible at 360 px wide.

### Logic

- [X] T006 [US1] Add `summarize(dataset)` and `formatRange(firstDay, lastDay)` to `src/usage.ts` (depends on T003; same file). `summarize` returns `{ status: 'empty' }` when `records` is missing or has no entries, otherwise `{ status: 'ok', activeUsers, rangeLabel }` where `activeUsers` is the count of distinct `DailyUsageRecord.userId` having `DailyUsageRecord.requests` above 0 on at least one record (spend or other measures alone never count) and the range is the smallest and largest `DailyUsageRecord.day`. `formatRange` returns `D Mon YYYY – D Mon YYYY` per data-model.md "Range label": no leading zero on the day, a fixed English three-letter month table, en dash U+2013 with a space on each side, built by splitting the `YYYY-MM-DD` strings and never through `Date`. Covers: FR-005, FR-006, FR-009.
- [X] T007 [US1] Extend `src/usage.test.ts` with tests for T006: `summarize` on the bundled dataset gives `ok`, `activeUsers` 10 and `rangeLabel` `1 Nov 2026 – 30 Nov 2026` (en dash; assert the character code), with the expected 10 also computed in the test by a different method than the implementation (for example from the generator's known inactive pair) so the check is independent of `summarize`; on a small hand-built dataset a person with zero requests but spend above 0 is not counted, a person with requests on some days and zero on others counts once, and a person with requests on every day counts once; `summarize` returns `empty` for `records: []` and for a missing `records`; `formatRange` pads nothing (`2026-11-01` becomes `1 Nov`) and works across months and years. Run `npm test`. Covers: FR-005, FR-006, FR-009, SC-002.

### Page

- [X] T008 [US1] Create `src/App.tsx`: component `App({ dataset })` that calls `summarize` and renders, in the order given in contracts/page-contract.md: one `h1` `Cursor usage dashboard`; a visible `Sample data` label with a plain sentence (`Sample data: these numbers are fictional.`) above the tile; one `section` labelled by its own `h2` `Active users` (so it is a region named `Active users`) containing, for status `ok`, the value (for example `10`), the unit text `users` and the `rangeLabel` next to it, and for status `empty` only the message `No usage data to show.` (no number, no unit, no range). No chart, table, filter, link, button or other interactive element, and no second tile. Covers: FR-001, FR-004, FR-005, FR-006, FR-007, FR-009, FR-010, FR-011.
- [X] T009 [US1] Create `src/App.test.tsx` (Vitest, node environment, `renderToString` from `react-dom/server`, no DOM library): with the bundled dataset the output contains `Cursor usage dashboard` in exactly one `h1`, `Sample data`, `Active users`, `10`, `users`, `1 Nov 2026 – 30 Nov 2026`, exactly one `<section`, and none of `<a `, `<button`, `<input`, `<select`, `<textarea`, `<table`, `<canvas`, `<svg`; with `{ people: [], records: [] }` the output contains `No usage data to show.` and `Sample data` and does not contain `0 users`, `>0<` or a date range. Run `npm test`. Covers: FR-001, FR-004, FR-006, FR-007, FR-009, FR-010, FR-011.
- [X] T010 [US1] Create `index.html` (`<html lang="en">`, `<meta name="viewport" content="width=device-width, initial-scale=1">`, `<title>Cursor usage dashboard</title>`, `<div id="root">`, module script `/src/main.tsx`), `src/main.tsx` (import `src/styles.css` and `src/data/sample-usage.json`, mount `<App dataset={...} />` into `#root` with `createRoot`), and `src/styles.css` (system font stack; single column with a `max-width` container and padding; `overflow-wrap: anywhere`; no fixed widths and no media query needed at 360 px; near-black text on a white background; the `Sample data` label as visible bordered text, not colour alone). Then run `npm run typecheck`, `npm test` and `npm run build`; all must succeed and `dist/index.html` must reference assets under `/cursor-usage-dashboard/`. Depends on T008. Covers: FR-001, FR-003, FR-010, SC-005.

### End-to-end test

- [X] T011 [P] [US1] Create `playwright.config.ts`: `testDir` `e2e`, one Chromium project, viewport 360 by 740, `retries` 1 when `process.env.CI` is set and 0 otherwise, `use.baseURL` `http://localhost:4173/cursor-usage-dashboard/`, `webServer` running `npm run preview -- --port 4173 --strictPort` with `url` equal to that base URL and `reuseExistingServer` only when not in CI. Depends on T001. Covers: SC-001, SC-005 (enabler; plan.md "Verification").
- [X] T012 [US1] Create `e2e/dashboard.spec.ts`, one `test`, following plan.md "Verification of SC-001, SC-005 and FR-010" exactly. Before navigation open a CDP session (`context.newCDPSession(page)`) and throttle to about 5 Mbit/s down with 40 ms latency; record the start time and navigate with `page.goto('./')` (relative to `baseURL`), and record every request's origin with `page.on('request')`. Assert, using roles and visible text only (no CSS classes or test ids): `toHaveTitle('Cursor usage dashboard')`; the `h1` and the tile value visible, with the time elapsed since the start time at most 3000 ms (SC-001); every recorded request origin is the preview server's own origin (FR-003); one region named `Active users` containing `10`, `users` and `1 Nov 2026 – 30 Nov 2026`; `Sample data` visible and inside the viewport (`toBeInViewport`); exactly one region on the page; zero elements matching `a, button, input, select, textarea, [tabindex]`; `document.documentElement.scrollWidth <= clientWidth`; and the bounding boxes of the `h1`, the `Sample data` label, the region, the value and the range all lie within x 0 to 360. Install the browser once with `npx playwright install --with-deps chromium` (local, not part of the repository) and run `npm run test:e2e`. Depends on T010, T011. Covers: FR-001, FR-003, FR-004, FR-005, FR-006, FR-007, FR-010, FR-011, SC-001, SC-004, SC-005.

### Deployment

- [X] T013 [P] [US1] Create `.github/workflows/pages.yml` exactly as plan.md "Deployment" specifies: triggers `push` to `main`, `pull_request` to `main`, `workflow_dispatch`; top-level `permissions: contents: read`; job `build` with `actions/checkout@v7`, `actions/setup-node@v7` (`node-version-file: .nvmrc`, `cache: npm`), `npm ci`, `npm run typecheck`, `npm test`, `npx playwright install --with-deps chromium`, `npm run test:e2e`, then `actions/upload-pages-artifact@v5` with `path: dist` only when `github.ref` is `refs/heads/main` and the event is not `pull_request`; job `deploy` with `needs: build`, `if: github.ref == 'refs/heads/main' && github.event_name != 'pull_request'`, `permissions: pages: write, id-token: write`, `environment: github-pages` with `url: ${{ steps.deployment.outputs.page_url }}`, `concurrency: { group: pages, cancel-in-progress: false }`, and `actions/deploy-pages@v5` with `id: deployment`. No secrets, no `configure-pages`, no other actions. Check locally that the file parses as YAML (`python3 -c "import yaml,sys; yaml.safe_load(open('.github/workflows/pages.yml'))"`, or any YAML parser available); the real check is the Actions run on the pull request, which is not claimed until it has run. Depends on T001. Covers: FR-008, FR-003 (no network call beyond the site's own files; no secrets).

**Checkpoint**: US1 is complete when `npm run typecheck`, `npm test` and `npm run test:e2e` pass locally and the workflow's `build` job passes on the pull request. The deployed-site checks are the owner's (see "Owner steps").

---

## Phase 4: Polish

**Purpose**: Final checks across the feature. No new features.

- [X] T014 Run, in order, `npm ci`, `npm run typecheck`, `npm test`, `npm run test:e2e` from a clean checkout of the branch, and write in the pull request exactly which commands were run and their results (constitution III). A command that was not run must be listed as not run. Covers: SC-001, SC-002, SC-005.
- [X] T015 [P] Public-repository scan before the pull request is opened: confirm `git ls-files` shows no file under `data/private/`, no `.env` file, no file containing a string matching an email address (`git grep -nE '[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}' -- . ':!package-lock.json'` returns nothing, and for `package-lock.json` any match is reviewed by hand), and that every name in `src/data/sample-usage.json` starts with `Sample user`. Covers: FR-002, SC-003.
- [X] T016 [P] Follow quickstart.md "Setup and run" and "Checks": `npm run dev` shows the page at `http://localhost:5173/cursor-usage-dashboard/` with the title, label and tile (10 users, `1 Nov 2026 – 30 Nov 2026`); in the browser's DevTools confirm text contrast of at least 4.5:1 for the heading, label, value and range (manual; the automated test does not check contrast, per plan.md). Report the result, not just "done". Covers: FR-001, FR-006, FR-007, FR-010.

---

## Owner steps (not agent tasks)

These cannot be done by the agent and are required before the feature is visible on the deployed site (plan.md "Things the owner must do by hand"):

1. Settings, Pages, Source: **GitHub Actions** (one time, before the first merge to `main` that contains the workflow). Covers: FR-008.
2. Merge the implementation pull request(s); the `pages.yml` workflow publishes from `main`.
3. Run the deployed-site checks in quickstart.md: opens without sign-in, correct styling (proves the base path), content within 3 seconds, no sideways scroll at 360 px, contrast. Covers: FR-008, SC-001, SC-005, FR-010.

---

## Dependencies & Execution Order

- **T001 and T002** first, in order (T002 uses packages from T001).
- **T003 and T004 are parallel** (different files). **T005** needs both.
- **T006** needs T003 (same file). **T007** needs T005 and T006 (same test file).
- **T008** needs T006. **T009** needs T008. **T010** needs T008.
- **T011** and **T013** need only T001 and can run any time after it, in parallel with T003 to T010.
- **T012** needs T010 and T011.
- **T014** after all of T001 to T013. **T015** and **T016** after T012, parallel with each other.

```text
T001 -> T002 -> T003 -> T006 -> T007
T001 -> T004 -> T005 -> T007
T003 -> T005
T006 -> T008 -> T009
                 T008 -> T010 -> T012
T001 -> T011 --------------------^
T001 -> T013
T012, T013 -> T014 -> (T015, T016 in parallel)
```

### Parallel example

```text
Together after T002:   T003 (types)      T004 (generator and dataset)      T011 (Playwright config)      T013 (workflow)   (T004, T011 and T013 need only T001)
Together at the end:   T015 (public-repo scan)      T016 (quickstart and contrast check)
```

## Implementation Strategy

Single story, so the MVP is the whole feature. Build bottom up so every step is runnable: tooling (T001, T002), data (T003 to T005), logic (T006, T007), page (T008 to T010), browser test (T011, T012), workflow (T013), then the checks (T014 to T016). Stop at each test task and run it before continuing.

### Suggested pull request grouping (the owner decides)

Each pull request is small and tied to one task group (AGENTS.md):

1. **Data and tooling**: T001 to T005.
2. **Page and unit tests**: T006 to T010.
3. **End-to-end test, workflow and checks**: T011 to T016.

Note: the workflow (T013) and the end-to-end test land in group 3, so groups 1 and 2 have no CI run; their results are the local commands reported in each pull request. Moving T013 earlier would make `build` fail (`playwright test` finds no test) until T012 exists.

Never merge or deploy from an agent; the owner merges and performs the Owner steps.

## Notes

- A task is done only when its stated command was run and its result observed. Do not report an unrun test as passing.
- Do not add dependencies, a router, state library, UI kit, chart library, `@vitejs/plugin-react`, jsdom or Testing Library. If a task seems to need one, stop and raise it.
- Stop and ask if a task contradicts spec.md, plan.md, data-model.md or contracts/page-contract.md.
