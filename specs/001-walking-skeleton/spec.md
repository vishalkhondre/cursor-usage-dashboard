# Feature Specification: Walking Skeleton

**Feature Branch**: `cursor/spec-walking-skeleton-6d30` (spec directory: `specs/001-walking-skeleton`)

**Created**: 2026-12-03

**Status**: Draft

**Input**: User description: "Walking skeleton. As a team lead, I open the dashboard and see how many people used Cursor in a period, so I know the whole path works from data to the deployed site. The page is titled "Cursor usage dashboard". It loads a bundled synthetic dataset of per-user-per-day usage for a fictional team of about 12 people over 30 days. It shows one tile, "Active users": the number of people with any activity in the dataset's date range, with that date range shown next to it. A visible "Sample data" label makes clear the numbers are not real. The page is reachable at a public URL. Out of scope: charts, tables, filters, CSV import, sign-in."

## Clarifications

### Session 2026-12-03

- Q: Should the dataset include fully inactive people so the count is below the team size? → A: Yes. Exactly 2 of the 12 people are fully inactive, so the "Active users" tile MUST show 10.
- Q: Is "about 12" exactly 12 people? → A: Yes, exactly 12 people.
- Q: Which fixed 30-day window, and in which format is it displayed? → A: 1 Nov 2026 to 30 Nov 2026 inclusive, displayed as "1 Nov 2026 – 30 Nov 2026".
- Q: What makes a person "active"? → A: At least one request on at least one day in the range. Spend or other measures alone do not make a person active. The dataset may carry other measures for later features; their shape is decided in the plan stage.
- Q: Keep the clear message when the dataset has a problem (FR-009)? → A: Yes, keep FR-009 (scope narrowed by the next bullet).
- Q: Must this feature handle a dataset that cannot be loaded? → A: No. The dataset stays a bundled static file. In this feature the failure case is a dataset with no records. A dataset that cannot be loaded applies once data comes from outside the bundle, in feature 4 (CSV import).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - See how many people were active in the period (Priority: P1)

A team lead opens the dashboard at its public address. The page is titled "Cursor usage dashboard" and shows one tile, "Active users". The tile shows how many people made at least one request in the sample dataset (10 of the 12 people), and the date range the dataset covers is shown next to that number. A visible "Sample data" label tells the lead the numbers are fictional. This proves the whole path works, from data to the live site, and is the only user-visible slice in this feature.

**Why this priority**: It is the whole feature. Nothing else is in scope, and it is the first vertical slice that every later feature builds on.

**Independent Test**: Open the public URL in a browser with no sign-in. The title, the "Active users" tile with the number 10 and the date range "1 Nov 2026 – 30 Nov 2026", and the "Sample data" label are all visible. The number equals the count of distinct people with at least one request in the bundled dataset.

**Acceptance Scenarios**:

1. **Given** the dashboard is deployed, **When** a visitor opens its public URL, **Then** the page is titled "Cursor usage dashboard" and shows exactly one tile labelled "Active users".
2. **Given** the page has loaded, **When** the visitor reads the tile, **Then** it shows a whole number of users (with the unit "users") equal to the number of distinct people with at least one request in the dataset (10 for the bundled dataset), and shows the date range "1 Nov 2026 – 30 Nov 2026" next to it.
3. **Given** the page has loaded, **When** the visitor looks at the page, **Then** a "Sample data" label is visible without scrolling or interaction, and it is near the tile.
4. **Given** the dataset contains people with no requests on any day, **When** the tile is computed, **Then** those people are not counted, even if they have other measures such as spend.

---

### Edge Cases

- A person has zero requests on some days and at least one request on other days: they count once.
- A person has zero requests on every day: they are not counted, even if another measure (such as spend) is above zero.
- The bundled dataset contains no records: the page shows a clear message in place of the tile value rather than a blank page or a misleading "0 users" (see FR-009). A dataset that cannot be loaded is out of scope here because the data ships inside the page; it applies from feature 4, when data comes from outside the bundle.
- A narrow (phone-width) screen: title, tile, date range and "Sample data" label all stay readable without horizontal scrolling.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The page MUST be titled "Cursor usage dashboard" (both the visible heading and the browser tab title).
- **FR-002**: The system MUST include a bundled synthetic dataset of per-user-per-day usage for a fictional team of exactly 12 people covering 30 consecutive days, 1 Nov 2026 to 30 Nov 2026 inclusive, with exactly 12 people, of whom exactly 2 have no requests on any day. Every person in it MUST be clearly fictional (no real names, email addresses or employer names), and the dataset MUST contain no real usage data.
- **FR-003**: The dataset MUST be loaded with the page itself; viewing the page MUST NOT require any network call to a private service or any user-supplied data.
- **FR-004**: The page MUST show exactly one tile, labelled "Active users".
- **FR-005**: The tile value MUST be the number of distinct people with at least one request on at least one day within the dataset's date range, shown as a whole number with the unit "users". Spend or any other measure alone MUST NOT make a person active. For the bundled dataset the value MUST be 10.
- **FR-006**: The dataset's date range (first and last day, inclusive) MUST be shown next to the tile value, displayed exactly as "1 Nov 2026 – 30 Nov 2026" (en dash).
- **FR-007**: A "Sample data" label MUST be visible on the page at load, near the tile, stating that the numbers are not real.
- **FR-008**: The page MUST be reachable at a public URL without sign-in, and MUST show the same content to every visitor.
- **FR-009**: If the bundled dataset contains no records, the page MUST show a clear message instead of the tile value and MUST NOT show a count of zero as if it were real. Handling a dataset that cannot be loaded is not part of this feature; it applies once data comes from outside the bundle (feature 4).
- **FR-010**: The text of the title, tile label, value, unit, date range and "Sample data" label MUST be real text (readable by assistive technology and not conveyed by colour alone), and the page MUST remain readable at phone width, in line with the constitution's accessibility and clarity principle.
- **FR-011**: The feature MUST NOT include charts, tables, filters, CSV import or sign-in.

### Key Entities *(include if feature involves data)*

- **Person**: A fictional team member in the sample dataset. Identified by a clearly fictional label; has no real name, email address or employer.
- **Daily usage record**: One person's activity on one day, including at least a request count for that day. A request count of zero means no activity. The record may carry other measures for later features; their shape is decided in the plan stage. This is the per-user-per-day shape that later features build on.
- **Date range**: The first and last day (inclusive) covered by the dataset: 1 Nov 2026 to 30 Nov 2026, 30 consecutive days.
- **Active users figure**: The count of distinct people with at least one request within the date range; the single number the tile shows (10 for the bundled dataset).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A visitor with no account opens the public URL and sees the title, the "Active users" tile with its number and date range, and the "Sample data" label, all within 3 seconds on a typical broadband connection.
- **SC-002**: The "Active users" tile shows exactly 10 (12 people in the dataset, 2 of them fully inactive) with the date range "1 Nov 2026 – 30 Nov 2026", in 100% of checks, verified against a count made independently of the page.
- **SC-003**: 100% of the data in the repository for this feature is synthetic, with no real names, email addresses, employer names or real usage figures.
- **SC-004**: A first-time visitor can tell from the page alone that the numbers are sample data, without reading any documentation (the "Sample data" label is visible on load).
- **SC-005**: The page is fully readable and free of horizontal scrolling at a 360-pixel-wide screen.

## Assumptions

- "Active" means at least one request on at least one day in the date range. Spend or other measures alone do not make a person active. The dataset may carry other measures for later features; their shape is decided in the plan stage.
- The dataset has exactly 12 people, exactly 2 of whom are fully inactive, so the expected tile value is 10 and tests can assert it.
- The date range is fixed fictional dates, 1 Nov 2026 to 30 Nov 2026 inclusive (30 days), not "the last 30 days from today".
- The public URL is the project's GitHub Pages address, deployed by the owner. Agents do not deploy.
- The page is a static page with no backend and no sign-in, per the constitution.
- Dataset content is a fixed, hand-checked file so that the expected count is stable between runs.
- Desktop and phone browsers on current versions are in scope; older browsers are not.
