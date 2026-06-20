# Infrastructure

How the InfoServices website runs on AWS, for both environments. This is the human reference;
a condensed machine-readable version lives in [`../.agents/02-infrastructure.md`](../.agents/02-infrastructure.md).

> **Account `571166455241` · region `us-east-1` · VPC `vpc-fceaeb86` (shared default).**
> This AWS account hosts **many applications**. Never modify the VPC, its main route table, the IGW,
> or any resource you have not confirmed belongs to this website. Verify ownership (by `Project` /
> `Application` tag) before changing or deleting anything. All CLI uses `AWS_PROFILE=infoservices-admin`.

## Architecture

Visual diagrams: [dev](diagrams/dev-architecture.webp) · [prod](diagrams/prod-architecture.webp)
(also embedded in the [README](../README.md#architecture)).

```
                 ┌──────────────┐
   viewers ────▶ │  CloudFront  │  (HTTPS, caching, custom domain)
                 └──────┬───────┘
                        │ origin (Host forwarded via Managed-AllViewer)
                 ┌──────▼───────┐
                 │     ALB      │  (HTTPS:443 wildcard cert, HTTP→behavior)
                 └──────┬───────┘
                        │ :3000
                 ┌──────▼───────┐
                 │ ECS Fargate  │  (private subnets, no public IP)
                 │  service     │
                 └──┬────────┬──┘
            :5432 │          │  S3 (media, public-read, served direct)
             ┌────▼────┐     └────────▶ S3 bucket
             │   RDS   │
             │ Postgres│   (private, SG-locked)
             └─────────┘

  Egress for private subnets (CodeBuild + Fargate): NAT instance (t4g.nano) + S3 gateway endpoint.
```

**CI/CD:** GitHub → CodeConnection (Source) → CodeBuild **in-VPC** (so `next build` reaches the
private RDS for ISR prerender) → image to ECR → ECS rolling deploy. Prod has a **manual approval**
gate between build and deploy.

**Naming convention:** `infoservices-website-cms-{env}-*`.
**Tags on everything:** `Project=info-services_website_cms-{env}`, `Environment={env}`,
`Owner=tarun`, `Application=infoservices`.

---

## Shared resources (both environments)

- **VPC:** `vpc-fceaeb86` (shared default — do not modify).
- **GitHub:** `infoservices-guest/infoservicespayload` (TEMP org — see handover note below).
- **CodeConnection:** `infoservices-web-cms`
  `arn:aws:codeconnections:us-east-1:571166455241:connection/1acdace8-0deb-4454-86a8-6fc97f2e7ca7`
  (AVAILABLE/authorized for the `infoservices-guest` org — reused by both pipelines).
- **Wildcard cert:** `*.infoservices.com`
  `arn:aws:acm:us-east-1:571166455241:certificate/429a8af4-0143-4122-a242-64d49da94c08`
  (reuse for all subdomains — never request per-subdomain certs).

---

## Dev environment

- **URL:** `cms-uat.infoservices.com` (Route 53 zone `Z015789629WP8T39HEUX`, A-record ALIAS → ALB).
  **No-indexed** at the ALB (see below). No CloudFront — DNS points straight at the ALB.
- **Branch:** `sandbox` → CodePipeline `infoservices-website-cms-dev` (auto-deploy, no approval gate).
  (`main` is a non-deploying integration branch — wired to no pipeline.)
- **ECR:** `infoservices-website-cms-dev`.
- **ECS:** cluster/service `infoservices-website-cms-dev` / `-svc` (Fargate, 1 task, downsized).
  Task def family `infoservices-website-cms-dev`, container `web`, port 3000.
- **ALB:** `infoservices-web-cms-dev-alb` · TG `infoservices-web-cms-dev-tg` (IP, :3000, health `/`).
  HTTPS:443 (wildcard cert) + HTTP:80.
  **No-index rule:** HTTPS:443 listener has a fixed-response rule (priority 10) returning
  `/robots.txt` → `User-agent: *\nDisallow: /`. **Do NOT replicate this on prod.**
- **Networking:** private subnets `subnet-0c17d6b31a7fb7812` (1a) + `subnet-045fcf5c451ac7750` (1b);
  NAT instance `i-018d4aea857cad758` (t4g.nano, AL2023, nft masquerade); route table
  `rtb-012bfb81650b5471d` (0.0.0.0/0 → NAT + S3 endpoint).
- **Security groups:** app `sg-0db8e2966e0d28fa7`, NAT `sg-03abced6c696dbd96`, ALB
  `sg-0789b23f106ce43ff`. RDS SG `sg-07e88c25a26f66410` allows :5432 from the app SG.
- **CodeBuild:** `infoservices-website-cms-dev-build` (image `standard:8.0`, MEDIUM, privileged,
  VPC = private subnets + app SG). Per-project env: `ECR_REPO`, `SECRET_ID`.
- **Secret:** `infoservices/website-cms/dev/app`.
- **Media bucket:** `infoservices-website-cms-dev-media` (public-read, served direct).
- **Artifact bucket:** `infoservices-website-cms-dev-releases` (versioned).
- **IAM:** `-codebuild-role`, `-ecs-exec-role`, `-ecs-task-role`, `-codepipeline-role`.

## Prod environment

- **URL:** `www.infoservices.com`, fronted by **CloudFront `E2RNMUEYF4Q773`**
  (`ds1f7fd6hxxwb.cloudfront.net`). The default behavior's origin is the prod ALB.
- **Branch:** `production` → CodePipeline `infoservices-website-cms-prod`
  (Source → Build → **Approve (manual)** → Deploy). Approve in the CodePipeline console.
- **ECR:** `infoservices-website-cms-prod`.
- **ECS:** cluster/service `infoservices-website-cms-prod` / `-svc` (Fargate, 1vCPU/2GB).
  Task def family `infoservices-website-cms-prod`, container `web`, port 3000, 11 secrets injected
  from the prod secret. Rolling deploy 100/200, health grace 180s.
- **ALB:** `infoservices-web-cms-prod-alb`
  (`infoservices-web-cms-prod-alb-429920248.us-east-1.elb.amazonaws.com`) ·
  TG `infoservices-web-cms-prod-tg`. HTTPS:443 (wildcard cert); HTTP:80 is forwarded (it is only hit
  by CloudFront — viewers get HTTPS at CloudFront).
- **CloudFront origin:** points at the prod ALB **http-only**, with Host forwarded via the managed
  **AllViewer** origin-request-policy so Fargate sees `www.infoservices.com`.
- **Networking:** private subnets `subnet-0d75e168b1d82904d` (1a) + `subnet-0074c4638b8dfa3a9` (1b);
  NAT instance `i-01065bbfe7ae18b79` (t4g.nano, nft); route table `rtb-03a718914f9b28275`.
- **Security groups:** ALB `sg-08dd477f7cd36dbce`, Fargate `sg-0630f4fb323689e64`, NAT
  `sg-054dd0d715730e6b6`. RDS SG `sg-01de212fed41050a2` allows :5432 from the Fargate SG.
- **CodeBuild:** `infoservices-website-cms-prod-build` (per-project `ECR_REPO`, `SECRET_ID`).
- **Secret:** `infoservices/website-cms/prod/app` (ARN suffix `-XxzDIl`).
- **RDS:** `infoservices-website-cms-prod-postgres` (private, `PubliclyAccessible=false`).
- **Media bucket:** `infoservices-website-cms-prod-media` (public-read, served direct).
  Writer = IAM user `infoservices-website-cms-prod-s3-app`.
- **Artifact bucket:** `infoservices-website-cms-prod-releases` (versioned).
- **IAM:** `-codebuild-role`, `-ecs-exec-role`, `-ecs-task-role`, `-codepipeline-role`,
  `-nat-ssm-role` (+ instance profile).

---

## Deploying

Branch model: `sandbox` → dev (auto), `main` → integration (no deploy), `production` → prod (manual gate).

```bash
# dev
git checkout sandbox && git merge main && git push origin sandbox   # auto build + rolling deploy

# integrate (no deploy)
git checkout main && git merge sandbox && git push origin main

# prod
git checkout production && git merge main && git push origin production
# then: CodePipeline console → approve the gate → rolling deploy
```

Both pipelines build the same `Dockerfile` via `buildspec.yml` (build-only; **migrations are never
run by the pipeline** — see [`MIGRATIONS.md`](MIGRATIONS.md)).

## Rollback

- **App-level (either env):** redeploy the previous image — ECS rolling update keeps old tasks until
  new ones are healthy, so a bad deploy never causes downtime. You can also re-point the ECS service
  to a previous task-def revision.
- **Prod cutover-level:** prod `www` is served through CloudFront `E2RNMUEYF4Q773`. If the whole
  Fargate stack needs to be bypassed, re-point the CloudFront default-behavior origin back to the
  legacy origin, then invalidate `/*`. (Keep this in mind only while the legacy fallback still
  exists — see cleanup below.)

## NAT instance gotchas (AL2023)

- AL2023 has **no iptables** — configure NAT with **`nft`** masquerade on `ens5`, enable
  `net.ipv4.ip_forward`, and persist to `/etc/sysconfig/nftables.conf`.
- **Disable source/dest check** on the NAT instance.
- Attach an SSM instance profile so it can be fixed without SSH.

## Build/CI gotchas

- CodeBuild image must be `aws/codebuild/standard:8.0` (Node 22).
- Install pnpm via `npm install -g pnpm@10.27.0` — corepack signature verification fails in CI.
- No bash substring `${VAR:0:12}` in buildspec — use `cut -c1-12`.
- Build needs the DB (ISR prerender) → CodeBuild must be in-VPC and the RDS SG must allow the
  build/app SG.
- Editing a Secrets Manager value from PowerShell: write **without a BOM**
  (`[System.IO.File]::WriteAllText($p,$json,(New-Object System.Text.UTF8Encoding($false)))`) — a BOM
  breaks `jq` in the build.
- ECS task secrets reference JSON keys: `arn:...:secret:NAME-SUFFIX:KEY::` (the `-XXXXXX` suffix is required).
- Container name **must** be `web` (matches `imagedefinitions.json` from the buildspec).
- CodePipeline artifact buckets need S3 versioning enabled.
- Windows git-bash mangles leading-`/` args (`/ecs/...`, health-check path `"/"`) — run those via
  PowerShell or set `MSYS_NO_PATHCONV=1`.

---

## Open follow-ups

- **Pending cleanup of legacy fallback** (do only when prod is confidently stable; verify ownership
  by tag before each delete): retire the old EC2 host(s) and their SGs/roles, remove the legacy
  CloudFront origin once unused, delete the redundant old media bucket
  `infoservices-payload-dev-media`, and deregister stale ECS task-def revisions.
- **Dev media bucket:** some dev DB media records may still reference the prod bucket URL; repoint
  dev fully to `infoservices-website-cms-dev-media` when convenient (do not hand-edit the DB).
- **GitHub handover:** move the repo from the temporary `infoservices-guest` org to the permanent
  org, and update the CodeConnection if the org changes.
