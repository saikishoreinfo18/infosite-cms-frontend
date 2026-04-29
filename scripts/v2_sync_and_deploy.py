import argparse
import os
import sys
import tarfile
from pathlib import Path
import paramiko


DEFAULT_HOST = "168.144.95.99"
DEFAULT_USER = "root"
DEFAULT_REMOTE_APP_DIR = "/var/www/infoservices-v2"
DEFAULT_REMOTE_APP_USER = "infoservices"
DEFAULT_REMOTE_PROCESS = "infoservices-v2"
DEFAULT_REMOTE_TMP_TAR = "/tmp/payload-site-v2-sync.tar.gz"
DEFAULT_BACKUP_DIR = "/var/backups/infoservices-v2"


def run_cmd(client: paramiko.SSHClient, cmd: str):
    _, stdout, stderr = client.exec_command(cmd)
    out = stdout.read().decode("utf-8", errors="replace")
    err = stderr.read().decode("utf-8", errors="replace")
    code = stdout.channel.recv_exit_status()
    return code, out, err


def print_streams(out: str, err: str):
    if out:
        sys.stdout.buffer.write(out.encode("utf-8", errors="replace"))
    if err:
        sys.stderr.buffer.write(err.encode("utf-8", errors="replace"))


def create_local_tar(project_root: Path, local_tar: Path):
    exclude_dirs = {".git", "node_modules", ".next", ".cursor", "docs"}
    exclude_files = {
        ".env",
        "payload.db",
        "payload.db-shm",
        "payload.db-wal",
        "tsconfig.tsbuildinfo",
    }
    with tarfile.open(local_tar, "w:gz") as tar:
        for base, dirs, files in os.walk(project_root):
            rel = os.path.relpath(base, project_root)
            dirs[:] = [d for d in dirs if d not in exclude_dirs]
            for file_name in files:
                if file_name in exclude_files:
                    continue
                full = Path(base) / file_name
                arcname = str(full.relative_to(project_root)).replace("\\", "/")
                tar.add(str(full), arcname=arcname)


def deploy(args) -> int:
    project_root = Path(args.project_root).resolve()
    local_tar = Path(args.local_tar).resolve()

    if args.build_local_tar:
        create_local_tar(project_root, local_tar)
        print(f"Created local tar: {local_tar}")

    ssh = paramiko.SSHClient()
    ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())
    ssh.connect(
        args.host,
        username=args.user,
        password=args.password,
        look_for_keys=False,
        allow_agent=False,
        timeout=30,
    )
    try:
        sftp = ssh.open_sftp()
        try:
            sftp.put(str(local_tar), args.remote_tar)
        finally:
            sftp.close()

        deploy_cmd = f"""
set -e
TS="$(date +%Y%m%d_%H%M%S)"
APP_DIR="{args.remote_app_dir}"
BACKUP_DIR="{args.backup_dir}"
APP_USER="{args.remote_app_user}"
PROCESS="{args.remote_process}"

mkdir -p "$BACKUP_DIR"
mkdir -p /tmp/v2-deploy-stage
rm -rf /tmp/v2-deploy-stage/*

cp "$APP_DIR/.env" /tmp/v2-env.bak
cp "$APP_DIR/next.config.mjs" /tmp/v2-next-config.bak

tar -czf "$BACKUP_DIR/code_$TS.tar.gz" -C "$APP_DIR" .
cp "$APP_DIR/payload-v2.db" "$BACKUP_DIR/payload-v2_$TS.db" || true
echo "$TS" > "$BACKUP_DIR/latest"

tar -xzf "{args.remote_tar}" -C /tmp/v2-deploy-stage
rsync -a --delete --exclude '.env' --exclude 'next.config.mjs' /tmp/v2-deploy-stage/ "$APP_DIR"/
mv /tmp/v2-env.bak "$APP_DIR/.env"
mv /tmp/v2-next-config.bak "$APP_DIR/next.config.mjs"

chown -R "$APP_USER:$APP_USER" "$APP_DIR"
su - "$APP_USER" -c 'cd "$APP_DIR" && pnpm install --frozen-lockfile'
su - "$APP_USER" -c 'cd "$APP_DIR" && NODE_OPTIONS=--max-old-space-size=2048 pnpm build'
su - "$APP_USER" -c 'pm2 restart "$PROCESS" --update-env && pm2 save'

curl -sf "http://127.0.0.1:{args.health_port}{args.health_path}" > /dev/null
echo "DEPLOY_OK ts=$TS"
"""
        code, out, err = run_cmd(ssh, deploy_cmd)
        print_streams(out, err)
        return code
    finally:
        ssh.close()


def rollback(args) -> int:
    ssh = paramiko.SSHClient()
    ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())
    ssh.connect(
        args.host,
        username=args.user,
        password=args.password,
        look_for_keys=False,
        allow_agent=False,
        timeout=30,
    )
    try:
        ts_expr = args.rollback_ts if args.rollback_ts else "$(cat \"{}/latest\")".format(args.backup_dir)
        rollback_cmd = f"""
set -e
APP_DIR="{args.remote_app_dir}"
BACKUP_DIR="{args.backup_dir}"
APP_USER="{args.remote_app_user}"
PROCESS="{args.remote_process}"
TS="{ts_expr}"

test -f "$BACKUP_DIR/code_$TS.tar.gz"
cp "$APP_DIR/.env" /tmp/v2-env.bak
cp "$APP_DIR/next.config.mjs" /tmp/v2-next-config.bak
rm -rf "$APP_DIR"/*
tar -xzf "$BACKUP_DIR/code_$TS.tar.gz" -C "$APP_DIR"
mv /tmp/v2-env.bak "$APP_DIR/.env"
mv /tmp/v2-next-config.bak "$APP_DIR/next.config.mjs"
if [ -f "$BACKUP_DIR/payload-v2_$TS.db" ]; then cp "$BACKUP_DIR/payload-v2_$TS.db" "$APP_DIR/payload-v2.db"; fi
chown -R "$APP_USER:$APP_USER" "$APP_DIR"
su - "$APP_USER" -c 'pm2 restart "$PROCESS" --update-env && pm2 save'
echo "ROLLBACK_OK ts=$TS"
"""
        code, out, err = run_cmd(ssh, rollback_cmd)
        print_streams(out, err)
        return code
    finally:
        ssh.close()


def parse_args():
    parser = argparse.ArgumentParser(description="Deploy code to V2 only with backup and rollback.")
    parser.add_argument("--host", default=DEFAULT_HOST)
    parser.add_argument("--user", default=DEFAULT_USER)
    parser.add_argument("--password", default=os.getenv("V2_DEPLOY_PASSWORD", ""))
    parser.add_argument("--project-root", default=str(Path(__file__).resolve().parents[1]))
    parser.add_argument("--local-tar", default=str(Path(__file__).resolve().parents[2] / "payload-site-v2-sync.tar.gz"))
    parser.add_argument("--remote-tar", default=DEFAULT_REMOTE_TMP_TAR)
    parser.add_argument("--remote-app-dir", default=DEFAULT_REMOTE_APP_DIR)
    parser.add_argument("--remote-app-user", default=DEFAULT_REMOTE_APP_USER)
    parser.add_argument("--remote-process", default=DEFAULT_REMOTE_PROCESS)
    parser.add_argument("--backup-dir", default=DEFAULT_BACKUP_DIR)
    parser.add_argument("--health-port", type=int, default=3001)
    parser.add_argument("--health-path", default="/v2")
    parser.add_argument("--build-local-tar", action="store_true", default=True)
    parser.add_argument("--no-build-local-tar", action="store_false", dest="build_local_tar")
    parser.add_argument("--rollback", action="store_true")
    parser.add_argument("--rollback-ts", default="")
    args = parser.parse_args()
    if not args.password:
        parser.error("Missing password. Pass --password or set V2_DEPLOY_PASSWORD.")
    return args


def main() -> int:
    args = parse_args()
    if args.rollback:
        return rollback(args)
    return deploy(args)


if __name__ == "__main__":
    raise SystemExit(main())

