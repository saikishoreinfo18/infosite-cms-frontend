#!/usr/bin/env bash
set -euo pipefail

APP_BASE="/opt/infoservices"
CURRENT_LINK="$APP_BASE/current"
PREVIOUS_LINK="$APP_BASE/previous"
APP_NAME="infoservices"
MAIN_PORT=3000

log() {
  echo
  echo "=================================================="
  echo "$1"
  echo "=================================================="
}

health_check() {
  for attempt in 1 2 3 4 5 6; do
    if curl -I --max-time 20 "http://127.0.0.1:${MAIN_PORT}" >/dev/null 2>&1; then
      return 0
    fi
    echo "Health check attempt ${attempt} failed on port ${MAIN_PORT}, retrying in 5s..."
    sleep 5
  done
  return 1
}

if [ ! -L "$PREVIOUS_LINK" ]; then
  echo "No previous release link found."
  exit 1
fi

PREVIOUS_TARGET="$(readlink -f "$PREVIOUS_LINK")"
if [ -z "$PREVIOUS_TARGET" ] || [ ! -d "$PREVIOUS_TARGET" ]; then
  echo "Previous release target is invalid."
  exit 1
fi

log "Rolling back to previous release"
if pm2 describe "$APP_NAME" >/dev/null 2>&1; then
  pm2 delete "$APP_NAME" >/dev/null 2>&1 || true
fi

ln -sfn "$PREVIOUS_TARGET" "$CURRENT_LINK"

set -a
# shellcheck disable=SC1090
. "$CURRENT_LINK/.env.exports"
set +a
export HOST=127.0.0.1
export PORT="$MAIN_PORT"
pm2 start "$CURRENT_LINK/server.js" --name "$APP_NAME" --cwd "$CURRENT_LINK"
pm2 save

if ! health_check; then
  echo "Rollback target failed health check."
  pm2 logs "$APP_NAME" --lines 80 --nostream || true
  exit 1
fi

log "Rollback completed successfully"
readlink -f "$CURRENT_LINK"
