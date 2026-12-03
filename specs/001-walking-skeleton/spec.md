# Feature Specification: Walking Skeleton

**Feature Branch**: `cursor/spec-walking-skeleton-6d30` (spec directory: `specs/001-walking-skeleton`)

**Created**: 2026-12-03

**Status**: Draft

**Input**: User description: "Walking skeleton. As a team lead, I open the dashboard and see how many people used Cursor in a period, so I know the whole path works from data to the deployed site. The page is titled "Cursor usage dashboard". It loads a bundled synthetic dataset of per-user-per-day usage for a fictional team of about 12 people over 30 days. It shows one tile, "Active users": the number of people with any activity in the dataset's date range, with that date range shown next to it. A visible "Sample data" label makes clear the numbers are not real. The page is reachable at a public URL. Out of scope: charts, tables, filters, CSV import, sign-in."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - See how many people were active in the period (Priority: P1)

A team lead opens the dashboard at its public address. The page is titled "Cursor usage dashboard" and shows one tile, "Active users". The tile shows how many people had any activity in the sample dataset, and the date range the dataset covers is shown next to that number. A visible "Sample data" label tells the lead the numbers are fictional. This proves the whole path works, from data to the live site, and is the only user-visible slice in this feature.

**Why this priority**: It is the whole feature. Nothing else is in scope, and it is the first vertical slice that every later feature builds on.

**Independent Test**: Open the public URL in a browser with no sign-in. The title, the "Active users" tile with a number and its date range, and the "Sample data" label are all visible. The number equals the count of distinct people with any activity in the bundled dataset.

**Acceptance Scenarios**:

1. **Given** the dashboard is deployed, **When** a visitor opens its public URL, **Then** the page is titled "Cursor usage dashboard" and shows exactly one tile labelled "Active users".
2. **Given** the page has loaded, **When** the visitor reads the tile, **Then** it shows a whole number of users (with the unit "users") equal to the number of distinct people with any activity in the dataset, and shows the dataset's first and last dates next to it.
3. **Given** the page has loaded, **When** the visitor looks at the page, **Then** a "Sample data" label is visible without scrolling or interaction, and it is near the tile.
4. **Given** the dataset contains people with no activity on any day, **When** the tile is computed, **Then** those people are not counted.

---

### Edge Cases

- A person appears in the dataset on some days with zero activity and on other days with activity: they count once.
- A person appears only with zero-activity days: they are not counted.
- The dataset cannot be read or is empty: the page shows a clear message in place of the tile value rather than a blank page or a misleading "0 users" (see FR-009).
- A narrow (phone-width) screen: title, tile, date range and "Sample data" label all stay readable without horizontal scrolling.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The page MUST be titled "Cursor usage dashboard" (both the visible heading and the browser tab title).
- **FR-002**: The system MUST include a bundled synthetic dataset of per-user-per-day usage for a fictional team of about 12 people covering 30 consecutive days. Every person in it MUST be clearly fictional (no real names, email addresses or employer names), and the dataset MUST contain no real usage data.
- **FR-003**: The dataset MUST be loaded with the page itself; viewing the page MUST NOT require any network call to a private service or any user-supplied data.
- **FR-004**: The page MUST show exactly one tile, labelled "Active users".
- **FR-005**: The tile value MUST be the number of distinct people with any activity (greater than zero in at least one usage measure on at least one day) within the dataset's date range, shown as a whole number with the unit "users".
- **FR-006**: The dataset's date range (first and last day, inclusive) MUST be shown next to the tile value, in an unambiguous date format.
- **FR-007**: A "Sample data" label MUST be visible on the page at load, near the tile, stating that the numbers are not real.
- **FR-008**: The page MUST be reachable at a public URL without sign-in, and MUST show the same content to every visitor.
- **FR-009**: If the dataset cannot be loaded or contains no records, the page MUST show a clear message instead of the tile value and MUST NOT show a count of zero as if it were real.
- **FR-010**: The text of the title, tile label, value, unit, date range and "Sample data" label MUST be real text (readable by assistive technology and not conveyed by colour alone), and the page MUST remain readable at phone width, in line with the constitution's accessibility and clarity principle.
- **FR-011**: The feature MUST NOT include charts, tables, filters, CSV import or sign-in.

### Key Entities *(include if feature involves data)*

- **Person**: A fictional team member in the sample dataset. Identified by a clearly fictional label; has no real name, email address or employer.
- **Daily usage record**: One person's activity on one day, with at least one measure of how much they used Cursor that day. A zero measure means no activity. This is the per-user-per-day shape that later features build on.
- **Date range**: The first and last day (inclusive) covered by the dataset, 30 consecutive days.
- **Active users figure**: The count of distinct people having any activity within the date range; the single number the tile shows.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A visitor with no account opens the public URL and sees the title, the "Active users" tile with its number and date range, and the "Sample data" label, all within 3 seconds on a typical broadband connection.
- **SC-002**: The number on the tile equals the count of distinct people with any activity in the dataset, in 100% of checks (verified against a count made independently of the page).
- **SC-003**: 100% of the data in the repository for this feature is synthetic, with no real names, email addresses, employer names or real usage figures.
- **SC-004**: A first-time visitor can tell from the page alone that the numbers are sample data, without reading any documentation (the "Sample data" label is visible on load).
- **SC-005**: The page is fully readable and free of horizontal scrolling at a 360-pixel-wide screen.

## Assumptions

- "Active" means at least one usage measure greater than zero for that person on that day; the exact measures in the dataset are a planning decision, but at least one request-style count per person per day is expected.
- "About 12 people" is treated as exactly 12 people, so tests can assert a fixed expected count. At least one person in the dataset has no activity at all, so the tile is not trivially equal to the team size; the active count is therefore below 12.
- "30 days" means 30 consecutive calendar days, with the first and last dates shown inclusive, in an unambiguous format such as "1 Nov 2026 to 30 Nov 2026". The specific dates are fixed fictional dates, not "the last 30 days from today".
- The public URL is the project's GitHub Pages address, deployed by the owner. Agents do not deploy.
- The page is a static page with no backend and no sign-in, per the constitution.
- Dataset content is a fixed, hand-checked file so that the expected count is stable between runs.
- Desktop and phone browsers on current versions are in scope; older browsers are not.

## Open Questions for the Owner

These are defaults chosen in the Assumptions above, not settled decisions. They are raised here instead of guessed at.

1. Should the dataset deliberately include at least one fully inactive person so the tile is below the team size? (Proposed: yes, 12 people with the active count lower than 12, so the count is meaningful.)
2. Should "about 12" be exactly 12 people? (Proposed: yes.)
3. Which fixed 30-day window should the synthetic data cover, and in which date format should the range be shown? (Proposed: 1 Nov 2026 to 30 Nov 2026, shown as "1 Nov 2026 to 30 Nov 2026".)
4. Should "active" mean any request-count above zero, or also count other signals (for example spend)? (Proposed: any measure above zero; the measures are decided in the plan.)
