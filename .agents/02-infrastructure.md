# Infrastructure (for agents)

Condensed operational map. The full human reference is
[`../docs/INFRASTRUCTURE.md`](../docs/INFRASTRUCTURE.md) — keep both consistent.

> **Account `571166455241` · region `us-east-1` · VPC `vpc-fceaeb86` (shared default, hosts many
> apps).** Never modify the VPC/route tables/IGW or any resource not tagged for this website. CLI uses
> `AWS_PROFILE=infoservices-admin`.

## How it runs

```
viewers → CloudFront → ALB (:443 wildcard cert) → ECS Fargate (:3000, private subnets)
                                                      ├─ RDS Postgres (:5432, private)
                                                      └─ S3 media (public-read, served direct)
Private-subnet egress: NAT instance (t4g.nano, nftables) + S3 gateway endpoint.
```

**CI/CD:** GitHub → CodeConnection → CodeBuild (in-VPC, so `next build` reaches RDS) → ECR → ECS
rolling deploy. Prod has a manual approval gate before deploy.

- Naming: `infoservices-website-cms-{env}-*`.
- Tags: `Project=info-services_website_cms-{env}`, `Environment={env}`, `Owner=tarun`,
  `Application=infoservices`.

## Shared

- VPC `vpc-fceaeb86` (do not modify).
- Repo: `infoservices-guest/infoservicespayload` (temporary org — pending handover).
- CodeConnection `infoservices-web-cms`
  (`.../connection/1acdace8-0deb-4454-86a8-6fc97f2e7ca7`).
- Wildcard cert `*.infoservices.com`
  (`.../certificate/429a8af4-0143-4122-a242-64d49da94c08`) — reuse, never per-subdomain.

## Dev (`cms-uat.infoservices.com`, no-indexed, no CloudFront — DNS → ALB)

| Resource | Value |
|---|---|
| Branch / pipeline | `sandbox` / `infoservices-website-cms-dev` (auto-deploy). `main` deploys nothing. |
| ECR | `infoservices-website-cms-dev` |
| ECS | cluster/svc `infoservices-website-cms-dev` / `-svc`; container `web`; task def `infoservices-website-cms-dev` |
| ALB / TG | `infoservices-web-cms-dev-alb` / `infoservices-web-cms-dev-tg` |
| No-index | ALB :443 fixed-response rule (pri 10): `/robots.txt` → `Disallow: /` — **never copy to prod** |
| Subnets | `subnet-0c17d6b31a7fb7812` (1a), `subnet-045fcf5c451ac7750` (1b) |
| NAT / RT | `i-018d4aea857cad758` / `rtb-012bfb81650b5471d` |
| SGs | app `sg-0db8e2966e0d28fa7`, NAT `sg-03abced6c696dbd96`, ALB `sg-0789b23f106ce43ff`; RDS SG `sg-07e88c25a26f66410` allows :5432 from app SG |
| CodeBuild | `infoservices-website-cms-dev-build` (env `ECR_REPO`, `SECRET_ID`) |
| Secret | `infoservices/website-cms/dev/app` |
| Buckets | media `infoservices-website-cms-dev-media`; artifacts `infoservices-website-cms-dev-releases` (versioned) |
| IAM | `-codebuild-role`, `-ecs-exec-role`, `-ecs-task-role`, `-codepipeline-role` |

## Prod (`www.infoservices.com`, CloudFront `E2RNMUEYF4Q773`)

| Resource | Value |
|---|---|
| Branch / pipeline | `production` / `infoservices-website-cms-prod` (Source→Build→**Approve**→Deploy) |
| CloudFront | `E2RNMUEYF4Q773` (`ds1f7fd6hxxwb.cloudfront.net`); default origin = prod ALB, **http-only**, Host forwarded via Managed-AllViewer |
| ECR | `infoservices-website-cms-prod` |
| ECS | cluster/svc `infoservices-website-cms-prod` / `-svc` (1vCPU/2GB); container `web`; rolling 100/200, health grace 180s |
| ALB / TG | `infoservices-web-cms-prod-alb` (`...-429920248.us-east-1.elb.amazonaws.com`) / `infoservices-web-cms-prod-tg` |
| Subnets | `subnet-0d75e168b1d82904d` (1a), `subnet-0074c4638b8dfa3a9` (1b) |
| NAT / RT | `i-01065bbfe7ae18b79` / `rtb-03a718914f9b28275` |
| SGs | ALB `sg-08dd477f7cd36dbce`, Fargate `sg-0630f4fb323689e64`, NAT `sg-054dd0d715730e6b6`; RDS SG `sg-01de212fed41050a2` allows :5432 from Fargate SG |
| CodeBuild | `infoservices-website-cms-prod-build` (env `ECR_REPO`, `SECRET_ID`) |
| Secret | `infoservices/website-cms/prod/app` (ARN suffix `-XxzDIl`) |
| RDS | `infoservices-website-cms-prod-postgres` (private) |
| Buckets | media `infoservices-website-cms-prod-media` (writer IAM user `infoservices-website-cms-prod-s3-app`); artifacts `infoservices-website-cms-prod-releases` (versioned) |
| IAM | `-codebuild-role`, `-ecs-exec-role`, `-ecs-task-role`, `-codepipeline-role`, `-nat-ssm-role` |

## Gotchas (will bite you)

- CodeBuild image must be `aws/codebuild/standard:8.0` (Node 22).
- Install pnpm via `npm install -g pnpm@10.27.0` (corepack fails in CI).
- No `${VAR:0:12}` in buildspec — use `cut -c1-12`.
- Build needs DB (ISR) → CodeBuild in-VPC + RDS SG allows build/app SG.
- Editing a Secrets Manager value from PowerShell: write **without BOM** or `jq` breaks in the build.
- ECS task secret refs use JSON keys: `arn:...:secret:NAME-SUFFIX:KEY::`.
- Container name must be `web` (matches `imagedefinitions.json`).
- CodePipeline artifact buckets need S3 versioning.
- Windows git-bash mangles leading-`/` args — use PowerShell or `MSYS_NO_PATHCONV=1`.
- NAT on AL2023 = `nft` (no iptables); disable source/dest check; persist to
  `/etc/sysconfig/nftables.conf`.
