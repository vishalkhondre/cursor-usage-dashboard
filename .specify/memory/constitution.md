# Cursor Usage Dashboard Constitution

## Core Principles

### I. Spec Before Code, Human Approval at Every Gate

Work MUST follow the Spec Kit stages in order: constitution, specify, clarify, plan, tasks,
analyze, implement, converge. Each stage is delivered as its own pull request, and the owner
MUST approve it before the next stage starts. No implementation code MAY be written before the
feature's `spec.md`, `plan.md` and `tasks.md` are approved. Agents MUST NOT merge pull requests
or deploy; the owner does both. If a spec, plan or task is unclear or contradicts another
artifact, work MUST stop and the question MUST be raised instead of guessed at.

Rationale: the project exists to practise a disciplined, reviewable AI-assisted lifecycle, and
approval gates are what keep agent output accountable to a human.

### II. Vertical Slices That Reach the Deployed Site

Every feature MUST be a vertical slice: it is not complete until a user can see its result on
the deployed site. Features MUST NOT be split into horizontal layers (for example "all data
code first, all UI later") that deliver nothing visible on their own. A slice MAY be small, but
it MUST be end to end.

Rationale: visible increments prove the whole path works, from data to deployment, and keep
each pull request small and reviewable.

### III. Tests Are Required and Honestly Reported

Logic MUST have unit tests (Vitest). Every feature MUST have one end-to-end test (Playwright)
that exercises the user-visible result. A feature is not done until its tests exist and pass.
A test MUST NOT be reported as passing unless it was actually run and its result observed;
pull requests MUST state which tests were run and which were not.

Rationale: unrun tests reported as green are worse than no tests, because they remove the
reviewer's ability to trust the report.

### IV. Public-Repository Safety

This repository is public. Only synthetic data MAY be committed: no real usage exports, real
names, real email addresses or employer names in code, specs, tests, commit messages or pull
requests. Secrets, API keys and tokens MUST NOT be committed, and the app MUST NOT call any
private API. Real data MAY only be loaded by the user in their own browser through the CSV
import; it MUST NOT be uploaded, transmitted or stored by the app. `data/private/` MUST stay
ignored by git.

Rationale: a leak into a public repository cannot be undone, so prevention is the only
control.

### V. Simplicity

The app MUST be a static single-page app with no backend. The stack is React, TypeScript and
Vite, deployed to GitHub Pages by GitHub Actions. Dependencies MUST be kept minimal, and each
new runtime or development dependency MUST be justified in the feature's `plan.md` before it
is added. Complexity beyond what the current slice needs MUST NOT be introduced speculatively.

Code changes MUST be the smallest change that fully satisfies the approved spec, plan and
tasks, following the Ponytail rule in `.cursor/rules/ponytail.mdc`. The approved artifacts
decide what is built; Ponytail only decides how little code builds it. This principle MUST NOT
be used to drop or shrink an approved requirement or a required test.

Rationale: a small, dependency-light codebase is easier to review, secure and keep working on
static hosting.

### VI. Accessibility and Clarity

Every chart MUST have visible labels and a text alternative (for example a data table or
descriptive text) so its content is available without sight of the graphic. Every number MUST
show its unit (such as requests or US dollars), and every time-based view MUST state the date
range it covers. Colour MUST NOT be the only means of conveying information. Interactive
controls MUST be reachable and operable by keyboard.

Rationale: a dashboard that cannot be read or interpreted unambiguously fails its purpose.

## Additional Constraints

- Node.js 20.19+ or 22.12+ is the supported runtime for tooling.
- Vitest is used for unit tests and Playwright for end-to-end tests.
- All demo and test data MUST be generated synthetically and be clearly fictional.
- The stack above was proposed in `AGENTS.md` and is confirmed or changed in feature 1's
  `plan.md`; a change to it after that MUST be made by amending this constitution or
  justified in a later `plan.md`.

## Development Workflow

- Each pull request MUST be small and tied to one Spec Kit stage or one task group.
- Each pull request MUST describe what changed, how it was tested, and which spec requirement
  it covers.
- After implement, converge MUST be run; implement and converge repeat until converge reports
  that the feature has converged.
- Plans and reviews MUST check compliance with this constitution, and any deviation MUST be
  recorded and justified in `plan.md` before implementation.

## Governance

This constitution supersedes other practices in this repository. `AGENTS.md` provides runtime
guidance for agents and MUST be kept consistent with it; if they conflict, this constitution
prevails and the conflict MUST be raised with the owner.

Amendments MUST be proposed through a pull request that states the change, the rationale and
the version bump, and MUST be approved by the owner before merging. Versioning follows semantic
versioning: MAJOR for removing or redefining a principle in a backward-incompatible way, MINOR
for adding a principle or section or materially expanding guidance, PATCH for clarifications
and wording. Compliance MUST be reviewed in every plan and every pull request review.

**Version**: 1.0.0 | **Ratified**: 2026-12-03 | **Last Amended**: 2026-12-03
