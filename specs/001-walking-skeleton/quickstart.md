# Quickstart: Walking Skeleton

**Date**: 2026-12-03 | **Plan**: [plan.md](plan.md) | **Contract**: [contracts/page-contract.md](contracts/page-contract.md)

How to run and check the feature once it is implemented. Nothing here exists until the implement stage; this describes the expected commands and results.

## Prerequisites

- Node.js 22.12 or newer (`nvm use` reads `.nvmrc`).
- A clone of the repository.

## Setup and run

```bash
npm ci
npm run dev        # http://localhost:5173/cursor-usage-dashboard/
```

Expected: the page titled "Cursor usage dashboard", the "Sample data" label, and one "Active users" tile showing 10 users and "1 Nov 2026 – 30 Nov 2026".

## Checks

```bash
npm run typecheck  # tsc --noEmit, no errors
npm test           # Vitest unit tests: count, range label, dataset invariants, page text
npm run test:e2e   # builds, serves the build with vite preview, runs the Playwright test (Chromium, 360 px wide, throttled network)
```

First time only, to get the browser: `npx playwright install --with-deps chromium`.

Expected: all three commands exit 0. Report only the commands you actually ran.

## Regenerating the sample data (rarely)

```bash
node scripts/generate-sample-data.mjs
npm test           # invariants must still pass
```

The output is deterministic; an unchanged generator produces no diff.

## Deployed-site check (owner, after the first publish)

1. Settings, Pages: Source is "GitHub Actions" (one-time, see plan.md).
2. Merge to `main`; the workflow `pages.yml` runs `build`, then `deploy`.
3. Open the URL on the `deploy` job. Expected: the same page as locally, over HTTPS, without signing in, with working styles (a page with no styling means the base path is wrong).
4. Open it on a phone or at 360 px width: no sideways scrolling.
5. Reload with the browser's network panel open and cache disabled: the title, tile and `Sample data` label appear within 3 seconds (SC-001 on the real site; the automated test only checks a throttled local build).
6. In the browser's DevTools, inspect the text and background colours and confirm contrast of at least 4.5:1 (the automated test does not check contrast).

## Where things are

| Need | File |
|------|------|
| What the page shows | `contracts/page-contract.md` |
| Dataset shape and invariants | `data-model.md` |
| Why each dependency exists | `research.md`, section 1 |
