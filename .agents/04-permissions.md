# Permissions & guardrails

What an agent must have, and must **ask the user for**, before operating — plus the hard rules that
are never overridden by a task instruction. Read this before touching AWS, secrets, the database, or
anything irreversible.

## Access an agent needs (ask the user to confirm it's available)

| To do this | You need | Ask the user for |
|---|---|---|
| Inspect/change AWS resources | `AWS_PROFILE=infoservices-admin`, region `us-east-1` | Confirmation the profile is configured and they authorize the specific action |
| Read build/runtime config | Secrets Manager `infoservices/website-cms/{env}/app` (read) | Explicit OK before reading a secret; never print its values |
| Deploy | push access to `infoservices-guest/infoservicespayload` (`main`/`production`) | Confirmation to push, and (prod) who approves the pipeline gate |
| Run a DB migration | the env's `DATABASE_URL` + network path to the private RDS | Explicit OK, and a confirmed backup, before running against prod |
| Change DNS / CloudFront | Route 53 zone `Z015789629WP8T39HEUX`, CloudFront `E2RNMUEYF4Q773` | Explicit OK — these are live-traffic changes |

Default posture: **read-only investigation is fine; any create/modify/delete on AWS, any write to a
database, any deploy to prod, and any DNS/CDN change requires explicit user approval for that
specific action.** Approval for one action does not extend to the next.

## Hard guardrails (never violate)

1. **Shared AWS account.** Account `571166455241` hosts **many applications**. Only touch resources
   you have confirmed belong to this website (tag `Application=infoservices` /
   `Project=info-services_website_cms-*`, or the named resources in `02-infrastructure.md`). **Never
   modify the shared VPC `vpc-fceaeb86`, its route tables, the IGW, or any other app's resources.**
   Verify ownership **before every** delete or change.
2. **Don't touch the database.** Deploys never migrate. Never hand-edit production data. Run
   migrations/content scripts only as a deliberate, approved, backed-up step.
3. **Don't rotate or expose secrets** unless explicitly asked. Never print secret values into logs,
   chat, or files. When editing a Secrets Manager value from PowerShell, write without a BOM.
4. **Prod is fix-only, not a redesign.** Don't make architectural changes to prod unprompted — fix
   and operate the existing stack. Propose larger changes to the user first.
5. **Confirm irreversible / outward-facing actions first** — deletes, DNS/CloudFront cutovers, prod
   deploys, force-pushes. Keep a rollback ready and state it.
6. **Be cost-aware.** This is a small footprint by design; flag anything that materially increases
   spend before creating it.

## When in doubt

Stop and ask. A short clarifying question is always cheaper than an irreversible mistake on a shared
production account. Prefer the smallest reversible step, and report what you did plainly (including
anything skipped or failed).
