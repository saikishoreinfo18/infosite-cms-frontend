# Agent context pack

This folder is the **single source of truth for AI coding agents** (Claude Code, Codex, Cursor,
etc.) working on the InfoServices website. Read it before making changes. It is written to be
self-contained: you should be able to operate from these files without re-deriving the architecture.

## Read these in order

1. [`01-application.md`](01-application.md) — what the app is: stack, structure, conventions, key code.
2. [`02-infrastructure.md`](02-infrastructure.md) — how it runs on AWS (dev + prod) and how it deploys.
3. [`03-operations.md`](03-operations.md) — deploys, migrations, common tasks, gotchas.
4. [`04-permissions.md`](04-permissions.md) — access an agent must request from the user, and the
   hard guardrails. **Read this before touching AWS, secrets, the database, or anything irreversible.**

Human-facing versions live in the repo root [`README.md`](../README.md) and
[`docs/`](../docs); when both exist, keep them consistent.

## Maintenance rule (important)

**Whenever you make a major code or infrastructure change, update this folder in the same change.**
Keep it accurate — a stale context pack is worse than none. Specifically:

- New/removed AWS resource, pipeline, environment, or domain → update `02-infrastructure.md`.
- New collection/global, route, API, or a change to build/deploy mechanics → update
  `01-application.md` and/or `03-operations.md`.
- New access requirement or guardrail → update `04-permissions.md`.

Do **not** document deprecated/removed infrastructure here — this pack describes the system as it is
now, not its history. (Git history is the record of the past.)

## Conventions worth knowing up front

- AWS naming: `infoservices-website-cms-{env}-*`; region `us-east-1`; account `571166455241`.
- Branches: `sandbox` = dev (auto-deploy), `production` = prod (manual gate), `main` = non-deploying
  integration branch. Promotion: feature → sandbox → main → production.
- The database is sacred: **deploys never migrate**, and agents never hand-edit prod data.
