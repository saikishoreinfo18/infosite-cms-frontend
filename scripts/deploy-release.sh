#!/usr/bin/env bash
set -euo pipefail

export PATH="/snap/bin:/usr/local/bin:/usr/bin:/bin:$HOME/.local/share/pnpm:$PATH"

if [ "$#" -lt 3 ]; then
  echo "Usage: $0 <release-bucket> <artifact-key> <secret-id> [aws-region]"
  exit 1
fi

RELEASE_BUCKET="$1"
ARTIFACT_KEY="$2"
SECRET_ID="$3"
AWS_REGION="${4:-us-east-1}"

APP_BASE="/opt/infoservices"
RELEASES_DIR="$APP_BASE/releases"
TMP_DIR="$APP_BASE/tmp"
CURRENT_LINK="$APP_BASE/current"
PREVIOUS_LINK="$APP_BASE/previous"
APP_NAME="infoservices"
CANDIDATE_NAME="${APP_NAME}-candidate"
MAIN_PORT=3000
CANDIDATE_PORT=3001
RUNTIME_SUBDIR="runtime"

log() {
  echo
  echo "=================================================="
  echo "$1"
  echo "=================================================="
}

health_check() {
  local port="$1"
  for attempt in 1 2 3 4 5 6; do
    if curl -I --max-time 20 "http://127.0.0.1:${port}" >/dev/null 2>&1; then
      return 0
    fi
    echo "Health check attempt ${attempt} failed on port ${port}, retrying in 5s..."
    sleep 5
  done
  return 1
}

write_env_exports() {
  local secret_json="$1"
  local output_path="$2"
  node -e "const fs=require('fs'); const data=JSON.parse(process.argv[1]); const lines=Object.entries(data).map(([k,v]) => \`export \${k}=\${JSON.stringify(String(v))}\`); fs.writeFileSync(process.argv[2], lines.join('\n') + '\n');" "$secret_json" "$output_path"
}

write_dotenv() {
  local secret_json="$1"
  local output_path="$2"
  node -e "const fs=require('fs'); const data=JSON.parse(process.argv[1]); const lines=Object.entries(data).map(([k,v]) => \`\${k}=\${String(v)}\`); fs.writeFileSync(process.argv[2], lines.join('\n') + '\n');" "$secret_json" "$output_path"
}

mkdir -p "$RELEASES_DIR" "$TMP_DIR"

RELEASE_ID="$(basename "$ARTIFACT_KEY" .tar.gz)"
if [ "$RELEASE_ID" = "$ARTIFACT_KEY" ]; then
  RELEASE_ID="$(basename "$ARTIFACT_KEY" .tgz)"
fi
RELEASE_DIR="$RELEASES_DIR/$RELEASE_ID"
ARTIFACT_PATH="$TMP_DIR/${RELEASE_ID}.tar.gz"
SECRET_PATH="$TMP_DIR/${RELEASE_ID}.secret.json"
ENV_EXPORTS_PATH="$RELEASE_DIR/.env.exports"
ENV_FILE_PATH="$RELEASE_DIR/.env"

log "Preparing release directory"
rm -rf "$RELEASE_DIR"
mkdir -p "$RELEASE_DIR"

log "Downloading release artifact"
aws s3 cp "s3://${RELEASE_BUCKET}/${ARTIFACT_KEY}" "$ARTIFACT_PATH" --region "$AWS_REGION" --no-progress
tar -xzf "$ARTIFACT_PATH" -C "$RELEASE_DIR"

log "Fetching app secrets"
aws secretsmanager get-secret-value \
  --secret-id "$SECRET_ID" \
  --region "$AWS_REGION" \
  --query SecretString \
  --output text > "$SECRET_PATH"

write_env_exports "$(cat "$SECRET_PATH")" "$ENV_EXPORTS_PATH"
write_dotenv "$(cat "$SECRET_PATH")" "$ENV_FILE_PATH"

log "Installing dependencies"
(
  cd "$RELEASE_DIR"
  export PATH="$HOME/.local/share/pnpm:$PATH:/usr/bin"
  pnpm install --frozen-lockfile
)

log "Building application"
(
  cd "$RELEASE_DIR"
  export PATH="$HOME/.local/share/pnpm:$PATH:/usr/bin"
  set -a
  # shellcheck disable=SC1090
  . "$ENV_EXPORTS_PATH"
  set +a
  NODE_OPTIONS=--max-old-space-size=3072 pnpm build
)

log "Preparing runtime bundle"
RUNTIME_DIR="$RELEASE_DIR/$RUNTIME_SUBDIR"
rm -rf "$RUNTIME_DIR"
mkdir -p "$RUNTIME_DIR/.next"
cp -R "$RELEASE_DIR/.next/standalone/." "$RUNTIME_DIR/"
cp -R "$RELEASE_DIR/.next/static" "$RUNTIME_DIR/.next/static"
if [ -d "$RELEASE_DIR/public" ]; then
  cp -R "$RELEASE_DIR/public" "$RUNTIME_DIR/public"
fi
cp "$ENV_EXPORTS_PATH" "$RUNTIME_DIR/.env.exports"
cp "$ENV_FILE_PATH" "$RUNTIME_DIR/.env"

log "Starting candidate release on port ${CANDIDATE_PORT}"
if pm2 describe "$CANDIDATE_NAME" >/dev/null 2>&1; then
  pm2 delete "$CANDIDATE_NAME" >/dev/null 2>&1 || true
fi

set -a
# shellcheck disable=SC1090
. "$RUNTIME_DIR/.env.exports"
set +a
export HOST=127.0.0.1
export PORT="$CANDIDATE_PORT"
pm2 start "$RUNTIME_DIR/server.js" --name "$CANDIDATE_NAME" --cwd "$RUNTIME_DIR"

if ! health_check "$CANDIDATE_PORT"; then
  echo "Candidate release failed health check."
  pm2 logs "$CANDIDATE_NAME" --lines 80 --nostream || true
  pm2 delete "$CANDIDATE_NAME" >/dev/null 2>&1 || true
  exit 1
fi

OLD_TARGET=""
if [ -L "$CURRENT_LINK" ]; then
  OLD_TARGET="$(readlink -f "$CURRENT_LINK")"
  if [ -n "$OLD_TARGET" ]; then
    ln -sfn "$OLD_TARGET" "$PREVIOUS_LINK"
  fi
fi

log "Switching live release"
if pm2 describe "$APP_NAME" >/dev/null 2>&1; then
  pm2 delete "$APP_NAME" >/dev/null 2>&1 || true
fi

ln -sfn "$RELEASE_DIR" "$CURRENT_LINK"

set -a
# shellcheck disable=SC1090
. "$CURRENT_LINK/$RUNTIME_SUBDIR/.env.exports"
set +a
export HOST=127.0.0.1
export PORT="$MAIN_PORT"
pm2 start "$CURRENT_LINK/$RUNTIME_SUBDIR/server.js" --name "$APP_NAME" --cwd "$CURRENT_LINK/$RUNTIME_SUBDIR"

if ! health_check "$MAIN_PORT"; then
  echo "Live release failed health check. Rolling back..."
  pm2 logs "$APP_NAME" --lines 80 --nostream || true
  pm2 delete "$APP_NAME" >/dev/null 2>&1 || true

  if [ -n "$OLD_TARGET" ]; then
    ln -sfn "$OLD_TARGET" "$CURRENT_LINK"
    set -a
    # shellcheck disable=SC1090
    . "$CURRENT_LINK/$RUNTIME_SUBDIR/.env.exports"
    set +a
    export HOST=127.0.0.1
    export PORT="$MAIN_PORT"
    pm2 start "$CURRENT_LINK/$RUNTIME_SUBDIR/server.js" --name "$APP_NAME" --cwd "$CURRENT_LINK/$RUNTIME_SUBDIR"
    health_check "$MAIN_PORT"
  fi

  pm2 delete "$CANDIDATE_NAME" >/dev/null 2>&1 || true
  pm2 save
  exit 1
fi

pm2 delete "$CANDIDATE_NAME" >/dev/null 2>&1 || true
pm2 save

log "Cleaning old releases"
mapfile -t all_releases < <(find "$RELEASES_DIR" -mindepth 1 -maxdepth 1 -type d | sort -r)
keep_current="$(readlink -f "$CURRENT_LINK" 2>/dev/null || true)"
keep_previous="$(readlink -f "$PREVIOUS_LINK" 2>/dev/null || true)"
kept=0
for release in "${all_releases[@]}"; do
  if [ "$release" = "$keep_current" ] || [ "$release" = "$keep_previous" ]; then
    continue
  fi

  kept=$((kept + 1))
  if [ "$kept" -gt 3 ]; then
    rm -rf "$release"
  fi
done

log "Release deployed successfully"
readlink -f "$CURRENT_LINK"
