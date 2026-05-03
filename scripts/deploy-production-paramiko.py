#!/usr/bin/env python3
"""
Non-interactive production deploy (tar + SFTP + remote extract/install/build/restart).
Optional: push local SQLite payload.db after code deploy (same flow as sync-content.ps1).

Requires: pip install paramiko, Windows tar or GNU tar, DEPLOY_SSH_PASSWORD in environment.

Usage (PowerShell):
  $env:DEPLOY_SSH_PASSWORD = 'your-root-password'
  $env:DEPLOY_SYNC_DB = '1'   # optional: also push ./payload.db and restart PM2
  python scripts/deploy-production-paramiko.py

Optional env: DEPLOY_SSH_HOST (default 168.144.95.99), DEPLOY_SSH_USER, DEPLOY_REMOTE_PATH,
DEPLOY_APP_USER, DEPLOY_SYNC_DB (set to 1/true/yes to sync SQLite).
"""
from __future__ import annotations

import os
import subprocess
import sys
import tempfile
import time
from pathlib import Path

import paramiko

ROOT = Path(__file__).resolve().parents[1]
HOST = os.environ.get("DEPLOY_SSH_HOST", "168.144.95.99")
USER = os.environ.get("DEPLOY_SSH_USER", "root")
PASSWORD = os.environ.get("DEPLOY_SSH_PASSWORD", "")
REMOTE_PATH = os.environ.get("DEPLOY_REMOTE_PATH", "/var/www/infoservices")
APP_USER = os.environ.get("DEPLOY_APP_USER", "infoservices")
PORT = int(os.environ.get("DEPLOY_SSH_PORT", "22"))


def truthy(name: str) -> bool:
    return os.environ.get(name, "").strip().lower() in ("1", "true", "yes", "y")


def run_remote(ssh: paramiko.SSHClient, script: str, label: str) -> None:
    print(f">>> {label}", flush=True)
    _, stdout, stderr = ssh.exec_command(script, get_pty=True)
    out = stdout.read().decode("utf-8", errors="replace")
    err = stderr.read().decode("utf-8", errors="replace")
    print(out.encode("ascii", errors="replace").decode("ascii"))
    if err.strip():
        print(err.encode("ascii", errors="replace").decode("ascii"), file=sys.stderr)
    code = stdout.channel.recv_exit_status()
    if code != 0:
        sys.exit(code)


def deploy_code(ssh: paramiko.SSHClient) -> None:
    ts = time.strftime("%Y%m%d-%H%M%S")
    name = f"payload-site-deploy-{ts}.tar.gz"
    local_tar = Path(tempfile.gettempdir()) / name
    remote_tar = f"/tmp/{name}"

    if local_tar.exists():
        local_tar.unlink()

    tar_cmd = [
        "tar",
        "-czf",
        str(local_tar),
        "--exclude=.git",
        "--exclude=node_modules",
        "--exclude=.next",
        "--exclude=.env",
        "--exclude=payload.db",
        "--exclude=payload.db-shm",
        "--exclude=payload.db-wal",
        "-C",
        str(ROOT),
        ".",
    ]
    print(">>>", " ".join(tar_cmd), flush=True)
    subprocess.run(tar_cmd, check=True)
    print(">>> tar done", local_tar.stat().st_size, "bytes", flush=True)

    sftp = ssh.open_sftp()
    try:
        print(">>> SFTP put", local_tar, "->", remote_tar, flush=True)
        sftp.put(str(local_tar), remote_tar)
    finally:
        sftp.close()

    remote = f"""set -euo pipefail
mkdir -p '{REMOTE_PATH}'
tar -xzf '{remote_tar}' -C '{REMOTE_PATH}'
chown -R {APP_USER}:{APP_USER} '{REMOTE_PATH}'
sudo -u {APP_USER} bash -lc 'cd {REMOTE_PATH} && pnpm install --frozen-lockfile'
sudo -u {APP_USER} bash -lc 'cd {REMOTE_PATH} && export NODE_OPTIONS=--max-old-space-size=2048 && pnpm build'
systemctl restart pm2-infoservices
systemctl is-active pm2-infoservices
rm -f '{remote_tar}'
curl -I --max-time 20 http://127.0.0.1/admin/login | head -n 8
"""
    run_remote(ssh, remote, "remote deploy script")
    local_tar.unlink(missing_ok=True)
    print("Code deploy completed successfully.", flush=True)


def sync_sqlite_db(ssh: paramiko.SSHClient) -> None:
    local_db = ROOT / "payload.db"
    if not local_db.is_file():
        print(">>> DEPLOY_SYNC_DB set but local payload.db missing; skipping DB sync.", flush=True)
        return

    ts = time.strftime("%Y%m%d-%H%M%S")
    remote_import = f"/tmp/payload-db-import-{ts}.db"

    sftp = ssh.open_sftp()
    try:
        print(">>> SFTP put", local_db, "->", remote_import, flush=True)
        sftp.put(str(local_db), remote_import)
    finally:
        sftp.close()

    remote = f"""set -euo pipefail
systemctl stop pm2-infoservices
rm -f '{REMOTE_PATH}/payload.db-wal' '{REMOTE_PATH}/payload.db-shm'
cp '{remote_import}' '{REMOTE_PATH}/payload.db'
chown -R {APP_USER}:{APP_USER} '{REMOTE_PATH}'
rm -f '{remote_import}'
systemctl start pm2-infoservices
systemctl is-active pm2-infoservices
curl -I --max-time 20 http://127.0.0.1/admin/login | head -n 8
"""
    run_remote(ssh, remote, "remote SQLite sync")
    print("Database sync completed successfully.", flush=True)


def main() -> None:
    if not PASSWORD:
        print("Set DEPLOY_SSH_PASSWORD in the environment.", file=sys.stderr)
        sys.exit(1)

    ssh = paramiko.SSHClient()
    ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())
    ssh.connect(
        hostname=HOST,
        port=PORT,
        username=USER,
        password=PASSWORD,
        look_for_keys=False,
        allow_agent=False,
        timeout=60,
    )
    try:
        deploy_code(ssh)
        if truthy("DEPLOY_SYNC_DB"):
            sync_sqlite_db(ssh)
    finally:
        ssh.close()


if __name__ == "__main__":
    main()
