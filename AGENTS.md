# AGENTS.md

Instructions for every AI agent working in this repository, local or cloud.

## What this project is

A small dashboard that shows how a team uses Cursor (now Grok Build): active users, requests, spend and model mix. It is also a learning project for running an AI-assisted software lifecycle with Spec-Driven Development.

## How we work: Spec-Driven Development with GitHub Spec Kit

- Follow the Spec Kit stages in order: constitution, specify, clarify, plan, tasks, analyze, implement, converge. Use the `speckit-*` skills in `.cursor/skills/`.
- Do one stage at a time. Deliver each stage as its own pull request, then stop and wait for the owner's approval before starting the next stage.
- Never write implementation code before the feature's `spec.md`, `plan.md` and `tasks.md` are approved.
- Each feature is one vertical slice that ends with something a user can see on the deployed site.
- After implement, run converge. Repeat implement and converge until converge reports that the feature has converged.
- Agents never merge pull requests and never deploy. The owner does both.
- If a spec, plan or task is unclear or contradicts another artifact, stop and ask. Do not guess.

## Ponytail: keep the code small

- The always-on rule `.cursor/rules/ponytail.mdc` applies to every stage that writes code. If the rule did not load for you, read that file and follow it.
- The approved spec, plan and tasks decide what gets built. Ponytail only decides how little code builds it. Never drop or shrink an approved requirement because of Ponytail. If a requirement looks unnecessary, say so and ask the owner.
- This project's testing rules win over Ponytail's "one small test": unit tests for logic and one end-to-end test per feature.
- Before asking the owner to review a pull request that contains code, run the `ponytail-review` skill on it and put its findings in the pull request description. It lists findings and changes no code.
- Ponytail is by Dietrich Gebert and MIT licensed. Its licence is in `.cursor/ponytail-LICENSE.txt`.

## Guardrails: this repository is public

- Synthetic data only. Never add real usage exports, real names, real email addresses or employer names to code, specs, tests, commit messages or pull requests.
- Never commit secrets, API keys or tokens. Nothing in this app calls a private API.
- Real data may only be loaded by the user in their own browser through the CSV import. It is never uploaded or stored by the app.
- `data/private/` is ignored by git and must stay that way.

## Proposed stack (confirmed or changed in feature 1's plan.md)

- Static single-page app with no backend: React, TypeScript and Vite.
- Vitest for unit tests and Playwright for one end-to-end test per feature.
- Deployed to GitHub Pages by GitHub Actions.
- Node.js 20.19+ or 22.12+.

## Planned features, in order

1. Walking skeleton: app shell, synthetic dataset, one tile, deployed.
2. Adoption overview: daily active users trend and a per-user table.
3. Usage and spend: requests and spend by user and by model, with a date-range filter.
4. CSV import: load a usage CSV in the browser and see the same views.

## Pull requests

- Keep each pull request small and tied to one Spec Kit stage or one task group.
- Describe what changed, how it was tested, and which spec requirement it covers.
- Never claim a test passed unless it was run.
