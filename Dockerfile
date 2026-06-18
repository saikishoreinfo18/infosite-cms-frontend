# syntax=docker/dockerfile:1
#
# Multi-stage build for Payload CMS 3 + Next.js 16 (standalone output).
# - deps    : install node_modules with pnpm (cached)
# - builder : run `next build` (needs DB reachable — done in CodeBuild in-VPC)
# - runner  : minimal runtime image, runs .next/standalone/server.js
#
# Build-time secrets (DATABASE_URL, PAYLOAD_SECRET, etc.) are passed as build
# args to the *builder* stage only. They are NOT declared in the runner stage,
# so they never end up in the final pushed image. Runtime config is injected
# by ECS from Secrets Manager.

# ---- Base -------------------------------------------------------------------
FROM node:22-bookworm-slim AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable
WORKDIR /app

# ---- Dependencies -----------------------------------------------------------
FROM base AS deps
COPY package.json pnpm-lock.yaml ./
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --frozen-lockfile

# ---- Builder ----------------------------------------------------------------
FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Build-time configuration (provided by CodeBuild from Secrets Manager).
ARG PAYLOAD_DATABASE=postgres
ARG DATABASE_URL
ARG PAYLOAD_SECRET
ARG NEXT_PUBLIC_SERVER_URL
ARG PAYLOAD_PUBLIC_SERVER_URL
ARG S3_BUCKET
ARG S3_REGION
ARG S3_PUBLIC_BASE_URL
ARG S3_ACCESS_KEY_ID
ARG S3_SECRET_ACCESS_KEY
ENV PAYLOAD_DATABASE=$PAYLOAD_DATABASE \
    DATABASE_URL=$DATABASE_URL \
    PAYLOAD_SECRET=$PAYLOAD_SECRET \
    NEXT_PUBLIC_SERVER_URL=$NEXT_PUBLIC_SERVER_URL \
    PAYLOAD_PUBLIC_SERVER_URL=$PAYLOAD_PUBLIC_SERVER_URL \
    S3_BUCKET=$S3_BUCKET \
    S3_REGION=$S3_REGION \
    S3_PUBLIC_BASE_URL=$S3_PUBLIC_BASE_URL \
    S3_ACCESS_KEY_ID=$S3_ACCESS_KEY_ID \
    S3_SECRET_ACCESS_KEY=$S3_SECRET_ACCESS_KEY \
    NEXT_TELEMETRY_DISABLED=1 \
    NODE_OPTIONS=--max-old-space-size=3072

RUN pnpm build

# ---- Runner -----------------------------------------------------------------
FROM node:22-bookworm-slim AS runner
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0

# Non-root runtime user
RUN groupadd --system --gid 1001 nodejs \
 && useradd --system --uid 1001 --gid nodejs nextjs

# Next.js standalone output (includes a traced minimal node_modules + server.js)
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/public ./public

USER nextjs
EXPOSE 3000

# Container-level healthcheck (ALB also health-checks the target).
HEALTHCHECK --interval=30s --timeout=5s --start-period=40s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "server.js"]
