# Implementation Plan: Walking Skeleton

**Branch**: `cursor/plan-walking-skeleton-6d30` (spec directory: `specs/001-walking-skeleton`) | **Date**: 2026-12-03 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/001-walking-skeleton/spec.md`

## Summary

Build the smallest static single-page app that proves the whole path from data to the deployed site: one page titled "Cursor usage dashboard" that imports a fixed synthetic dataset (12 fictional people, 1 Nov 2026 to 30 Nov 2026), computes how many people made at least one request, and shows that number (10) in one "Active users" tile with the date range "1 Nov 2026 – 30 Nov 2026" and a visible "Sample data" label. A GitHub Actions workflow type-checks, unit-tests, builds, end-to-end tests and publishes the build to GitHub Pages when a change lands on `main`; the same checks run on pull requests without publishing.

The dataset shape is decided here so features 2 to 4 reuse it unchanged: one record per person per day with a request count, spend and a per-model breakdown, using Cursor's field names where they could be verified (see [data-model.md](data-model.md) and [research.md](research.md)).

## Technical Context

**Language/Version**: TypeScript 7.x (strict), compiled by Vite. Node.js 22.12 or newer for all tooling; `.nvmrc` pins `22` and CI reads it (see Node version below).

**Primary Dependencies** (versions are the registry's latest on 2026-12-03; `package-lock.json` pins them):
- Runtime: `react`, `react-dom` (19.x).
- Development: `vite` (8.x), `typescript` (7.x), `@types/react`, `@types/react-dom`, `vitest` (5.x), `@playwright/test` (1.65.x), `@types/node` (added at implement, see below).
- Nothing else. Justification for every package and for what is deliberately left out is in [research.md](research.md) (Dependencies).
- Not added in this feature: router, state library, UI kit, chart library, CSS framework, `@vitejs/plugin-react`, jsdom or Testing Library.

**Storage**: None. One bundled JSON file, `src/data/sample-usage.json`, imported at build time. Nothing is stored or uploaded.

**Testing**: Vitest (node environment) for unit tests, including rendering the page to a string with `react-dom/server` so no DOM library is needed. One Playwright end-to-end test (Chromium only, 360 px wide viewport) against the production build served by `vite preview`; it also carries the load-time, no-horizontal-scroll and accessibility-tree checks described under Verification.

**Target Platform**: Current desktop and phone browsers, served as static files from GitHub Pages.

**Project Type**: Static single-page web app, no backend.

**Performance Goals**: SC-001 (content visible within 3 seconds on broadband), verified by a throttled load in the end-to-end test (see Verification). The production bundle is expected to be well under 150 kB gzipped including the dataset; no code splitting or lazy loading.

**Constraints**: No network call at runtime beyond loading the site's own static files (FR-003). Served under a sub-path of the Pages host (see Base path). Nothing in the page may depend on colour alone (FR-010).

**Scale/Scope**: 12 people, 360 daily records (12 x 30), one page, one tile.

### Amendment at implement stage: `@types/node` and the type-check scope

The plan first excluded `@types/node` and kept `e2e/` and `playwright.config.ts` out of `npm run typecheck`. Ponytail review finding 1 on PR #5 showed the cost: a type error in the end-to-end test or its config was never reported, because Playwright strips types without checking them. The owner approved the change: `@types/node` is added as a development dependency (`playwright.config.ts` reads `process.env.CI`), `tsconfig.json` lists `node` in `types`, and `include` also covers `e2e` and `playwright.config.ts`. Justification is in [research.md](research.md) (Dependencies). Nothing else changes.

### Node version

Node.js **22.12 or newer**, specified in three places: `.nvmrc` (`22`), `engines.node` in `package.json` (`>=22.12.0`), and CI via `actions/setup-node` with `node-version-file: .nvmrc`.

The constitution allows 20.19+ or 22.12+. This plan uses the narrower choice 22.12+ because the current Vitest (5.1.2) declares `node: ^22.12.0 || ^24.0.0 || >=26.0.0`, so Node 20 cannot run the unit tests. This is a selection within the constitution's range, not a deviation. Vite 8 and Playwright accept this range.

### Base path for the Pages URL

GitHub Pages serves a project site at `https://<owner>.github.io/cursor-usage-dashboard/`, so built asset URLs must start with `/cursor-usage-dashboard/`.

Decision: set it once, as a constant, in `vite.config.ts` (`base: '/cursor-usage-dashboard/'`). The dev server, `vite preview`, the Playwright test and the deployed site then all use the same path, so the end-to-end test exercises exactly the artifact that is published. No environment variable and no CLI flag are needed for the base path. If the repository is renamed or moved to a custom domain, that one line changes. Alternatives considered are in [research.md](research.md).

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-checked after Phase 1 design.*

| Principle | Check | Result |
|-----------|-------|--------|
| I. Spec before code, human approval | This PR is the plan stage only; no implementation code. `tasks.md` follows after approval. | Pass |
| II. Vertical slices reaching the deployed site | The slice is data to tile to deployed page; the workflow in this plan publishes it. | Pass |
| III. Tests required and honestly reported | Vitest unit tests for the count, date-range formatting, dataset invariants and page rendering; one Playwright end-to-end test covering SC-001, SC-005 and the FR-010 checks that can be automated (see Verification, which also lists what is not proven); CI runs both. The PR for implementation must state which were run. | Pass |
| IV. Public-repository safety | Dataset has no emails (field omitted on purpose), names are "Sample user NN", no real usage. Workflow uses only the built-in `GITHUB_TOKEN` with least-privilege permissions; no secrets. | Pass |
| V. Simplicity | Stack as constitution; two runtime and seven development dependencies, each justified; Ponytail applied (no plugin, no DOM test library, hardcoded base path). | Pass |
| VI. Accessibility and clarity | No charts in this feature. The value shows its unit ("users"), the tile states its date range, real text only, no colour-only meaning, no interactive controls. | Pass |

Post-design re-check (after data-model, contracts, quickstart): still Pass. No deviations, so Complexity Tracking is empty.

## Project Structure

### Documentation (this feature)

```text
specs/001-walking-skeleton/
├── plan.md              # This file
├── research.md          # Phase 0: decisions, dependency justification, Cursor field verification
├── data-model.md        # Phase 1: dataset shape reused by features 2 to 4
├── quickstart.md        # Phase 1: how to run, test and verify
├── contracts/
│   └── page-contract.md # Phase 1: what the page shows, as asserted by the end-to-end test
├── checklists/
│   └── requirements.md
└── tasks.md             # Created later by /speckit-tasks, not by this stage
```

### Source Code (repository root)

```text
.nvmrc                          # 22
.github/workflows/pages.yml     # build, test, publish
e2e/
└── dashboard.spec.ts           # the one Playwright test
index.html                      # <title>Cursor usage dashboard</title>, #root, module script
package.json
package-lock.json
playwright.config.ts
scripts/
└── generate-sample-data.mjs    # seeded, dependency-free; writes the dataset file
src/
├── App.tsx                     # page: heading, Sample data label, Active users tile
├── App.test.tsx                # renders to string; ok and empty states
├── data/
│   └── sample-usage.json       # committed output of the generator
├── main.tsx                    # mounts <App /> with the imported dataset
├── styles.css
├── usage.ts                    # types, summarize(), formatRange()
└── usage.test.ts               # count, range label, dataset invariants
tsconfig.json
vite.config.ts                  # base path and Vitest include pattern
```

**Structure Decision**: Single project at the repository root; no `backend/`, no `packages/`. `src/usage.ts` holds the only logic (count and range label) so it is unit-testable without a browser. The generator script is kept so the dataset invariants (12 people, 2 inactive, one spend-only day) are reproducible; it is run by hand, never in CI.

## Verification of SC-001, SC-005 and FR-010

All three are checked by the one Playwright test, `e2e/dashboard.spec.ts`, plus unit tests and one manual check. No new dependency: everything below uses Playwright's built-in API (`@playwright/test` is already in the plan). The test is a single test run in Chromium against the production build (`vite preview`, same base path as the deployed site) in a **360 x 740 viewport**, the narrowest case in the spec. It is one test, as the constitution requires, with several assertions.

| Requirement | What the check does | What it proves | What it does not prove |
|-------------|--------------------|----------------|------------------------|
| **SC-001**: content within 3 seconds on typical broadband | Before navigating, the test opens a Chromium DevTools session through Playwright (`context.newCDPSession`) and throttles the network to about 5 Mbit/s down with 40 ms latency, a stand-in for typical broadband. It then loads the page and asserts that the heading and the tile value are visible within 3000 ms of the start of navigation. | The built artifact (bundle size, number of requests, no blocking step) shows the full content in under 3 seconds on that throttled link. A bundle that grew too large or gained a blocking request would fail it. | Real network speed, the GitHub Pages server's own response time, a cold cache in another region, slow phones or other browsers. The throttle values are our assumption of "typical broadband", not a measurement. The deployed site is checked once by hand (quickstart, step 3). Timing on a shared CI runner can vary, so the limit is the spec's 3000 ms with no tighter margin, and CI sets Playwright `retries: 1`, so one flaky timing run does not fail the build. |
| **SC-005**: readable at 360 px wide, no horizontal scrolling | The viewport is 360 px wide. The test asserts `document.documentElement.scrollWidth <= clientWidth` (no sideways scroll) and that the bounding boxes of the heading, the `Sample data` label, the tile, the value and the range all lie within x = 0 to 360. | At 360 px in Chromium the page does not overflow sideways and none of the key elements is pushed or clipped outside the viewport. | Other widths, other browsers or real phones, user font-size or zoom settings, and whether text is comfortably readable (size and spacing are a design choice checked by eye in the quickstart). |
| **FR-010**: text, not colour alone, readable by assistive technology | Assertions use role and visible text, never CSS classes or test ids: `getByRole('heading', { level: 1, name: 'Cursor usage dashboard' })`, `getByRole('region', { name: 'Active users' })`, and `toHaveText` / `toBeVisible` for `10`, `users`, `1 Nov 2026 – 30 Nov 2026` and `Sample data`. The tab title is asserted with `toHaveTitle`. It also asserts that the page has no interactive elements (`a, button, input, select, textarea, [tabindex]` count is 0). | The title, tile label, value, unit, range and `Sample data` label are real text, exposed in the browser's accessibility tree under the expected roles and names, and visible. With no interactive element there is nothing a keyboard user cannot reach. Because the facts are found as text, they do not depend on colour. | That a screen reader reads the page well in practice, that colour contrast meets 4.5:1 (no contrast tool is added), or that nothing is conveyed by colour in a way a text assertion cannot see. Contrast is checked by hand: `styles.css` uses a single near-black text on white background pair (far above 4.5:1) and the quickstart has the owner confirm 4.5:1 with the browser's built-in contrast display in DevTools. |

Unit tests cover the logic behind these facts: the count (10), the range label, the empty state and the rendered text for both states (FR-005, FR-006, FR-009). The phone-width and load-time checks exist only in the end-to-end test because they need a real browser.

## Deployment (GitHub Actions to GitHub Pages)

One workflow, `.github/workflows/pages.yml`, with two jobs. Action versions are the latest releases on 2026-12-03 and are pinned by major version.

- **Triggers**: `push` to `main`, `pull_request` targeting `main`, and `workflow_dispatch`.
- **Top-level permissions**: `contents: read` only.
- **Job `build`** (every trigger): `actions/checkout@v7`; `actions/setup-node@v7` with `node-version-file: .nvmrc` and `cache: npm`; `npm ci`; `npm run typecheck`; `npm test`; `npx playwright install --with-deps chromium`; `npm run test:e2e` (builds, then runs the end-to-end test against `vite preview`); then, only when `github.ref` is `refs/heads/main` and the event is not a pull request, `actions/upload-pages-artifact@v5` with `path: dist`.
- **Job `deploy`** (`needs: build`, with `if: github.ref == 'refs/heads/main' && github.event_name != 'pull_request'`): permissions `pages: write` and `id-token: write`; `environment: github-pages` with the deployment URL output; `concurrency: { group: pages, cancel-in-progress: false }`; step `actions/deploy-pages@v5`.
- A failing test fails `build`, so `deploy` never runs and the previous site stays up.
- `actions/configure-pages` is not used: the base path is a constant and the Pages source is set by hand once, so the action adds nothing.

### Things the owner must do by hand in repository settings

1. **Settings, Pages, Build and deployment, Source: choose "GitHub Actions".** Without it the deploy job fails with a Pages-not-enabled error. The repository is public, so Pages is available on the free plan. At planning time the repository's Pages site did not exist yet (the Pages API returned 404).
2. **Settings, Actions, General**: confirm Actions are allowed for this repository. No change to "Workflow permissions" is needed, because the workflow declares its own.
3. **Settings, Environments, `github-pages`**: created automatically on the first deploy. Leave its default deployment-branch rule (only `main`) as is. Only publishing from `main` is intended.
4. **If a pull request's checks show "waiting for approval"**: approve the run in the pull request. Pull requests from branches in this same repository normally do not need it.
5. **Optional**: add branch protection on `main` requiring the `build` check, so a red build cannot be merged. Not required for the deploy to work.
6. **After the first successful deploy**: open the URL shown on the `deploy` job (or Settings, Pages) and run the quickstart's deployed-site check.

No secrets, tokens or variables need to be created.

## Complexity Tracking

No constitution violations; nothing to justify.
