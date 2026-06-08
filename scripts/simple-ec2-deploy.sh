#!/usr/bin/env bash
set -euo pipefail

export PATH="/home/ubuntu/.local/share/pnpm:/snap/bin:/usr/local/bin:/usr/bin:/bin:$PATH"

if [ "$#" -lt 3 ]; then
  echo "Usage: $0 <app-dir> <branch> <secret-id> [aws-region]"
  exit 1
fi

APP_DIR="$1"
BRANCH="$2"
SECRET_ID="$3"
AWS_REGION="${4:-us-east-1}"
APP_NAME="infoservices"
PORT=3000

log() {
  echo
  echo "=================================================="
  echo "$1"
  echo "=================================================="
}

health_check() {
  for attempt in 1 2 3 4 5 6; do
    if curl -I --max-time 20 "http://127.0.0.1:${PORT}" >/dev/null 2>&1; then
      return 0
    fi
    echo "Health check attempt ${attempt} failed, retrying in 5s..."
    sleep 5
  done
  return 1
}

write_dotenv() {
  local secret_json="$1"
  local output_path="$2"
  node -e "const fs=require('fs'); const data=JSON.parse(process.argv[1]); const lines=Object.entries(data).map(([k,v]) => \`\${k}=\${String(v)}\`); fs.writeFileSync(process.argv[2], lines.join('\n') + '\n');" "$secret_json" "$output_path"
}

cd "$APP_DIR"

log "Syncing repository"
git fetch origin
if git show-ref --verify --quiet "refs/heads/$BRANCH"; then
  git checkout "$BRANCH"
else
  git checkout -B "$BRANCH" "origin/$BRANCH"
fi
git reset --hard "origin/$BRANCH"

log "Refreshing environment from Secrets Manager"
SECRET_JSON="$(aws secretsmanager get-secret-value --secret-id "$SECRET_ID" --region "$AWS_REGION" --query SecretString --output text)"
write_dotenv "$SECRET_JSON" "$APP_DIR/.env"

log "Installing dependencies"
pnpm install --frozen-lockfile

log "Building application"
NODE_OPTIONS=--max-old-space-size=3072 pnpm build

log "Restarting PM2"
pm2 delete "$APP_NAME" >/dev/null 2>&1 || true
pm2 start pnpm --name "$APP_NAME" --cwd "$APP_DIR" -- start
pm2 save

if ! health_check; then
  echo "Application failed health check after deploy."
  pm2 logs "$APP_NAME" --lines 80 --nostream || true
  exit 1
fi

log "Deploy completed successfully"
git rev-parse --short HEAD
