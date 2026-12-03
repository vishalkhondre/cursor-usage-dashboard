# Page Contract: Walking Skeleton

**Date**: 2026-12-03 | **Plan**: [plan.md](../plan.md) | **Spec**: [spec.md](../spec.md)

The page is the feature's only interface. This contract lists exactly what a visitor and the end-to-end test can rely on. The Playwright test asserts these by role and visible text, not by CSS class or test id.

## Location

- Deployed: `https://<owner>.github.io/cursor-usage-dashboard/` (public, no sign-in).
- Local preview and test: `http://localhost:4173/cursor-usage-dashboard/` (same base path as the deployed site).

## Document

| Item | Value | Spec |
|------|-------|------|
| `<html lang>` | `en` | FR-010 |
| Browser tab title (`document.title`) | `Cursor usage dashboard` | FR-001 |
| `<meta name="viewport">` | `width=device-width, initial-scale=1` | SC-005 |

## Content when the dataset has records (status `ok`)

In reading order:

1. A level-1 heading with the text `Cursor usage dashboard` (exactly one `h1`). FR-001
2. A visible text label containing `Sample data`, followed by a short plain sentence that the numbers are fictional (for example `Sample data: these numbers are fictional.`). It is above the tile, in normal flow, visible at load with no scrolling at 360 px width and no interaction. FR-007, SC-004
3. Exactly one region named `Active users` (a `section` labelled by its own heading text `Active users`). It is the only tile on the page. FR-004
4. Inside the region, as real text:
   - the value `10` followed by the unit text `users` (read as "10 users"); FR-005
   - the date range `1 Nov 2026 – 30 Nov 2026` (en dash), next to the value in the same region. FR-006

Nothing else: no chart, table, filter, import control, sign-in or link. FR-011

## Content when the bundled dataset has no records (status `empty`)

- The same heading and the same `Sample data` label.
- The `Active users` region stays, but in place of the value and range it shows the message `No usage data to show.` The message is real text in the region. No `0`, no `users` unit, no date range. FR-009

## Accessibility and layout

- All of the above is real text; no information is carried by colour, icon or image alone. FR-010
- No horizontally scrolling content at 360 px viewport width. SC-005
- No interactive controls in this feature, so there is nothing to reach by keyboard.
- Text colour contrast at least 4.5:1 against the background. Checked by hand (not by the automated test); see plan.md, Verification.

## What tests check against this contract

| Test | Checks |
|------|--------|
| Unit: `summarize()` and `formatRange()` | value 10, label `1 Nov 2026 – 30 Nov 2026`, `empty` for no records |
| Unit: `App` rendered to a string | the `ok` text above and the `empty` text above |
| Unit: dataset invariants | the data-model invariants |
| End to end (Chromium, built site, 360 px viewport, throttled network) | tab title; one `h1`; one `Active users` region containing `10`, `users` and the range label; `Sample data` visible; content visible within 3000 ms; no horizontal overflow and key elements inside 0 to 360 px; no interactive elements. What this does and does not prove is in plan.md, Verification. |
