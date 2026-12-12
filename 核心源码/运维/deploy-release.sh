#!/usr/bin/env bash
set -Eeuo pipefail

PROJECT=/opt/抽奖小助手
SERVICE=war-thunder-silver-box.service
ARCHIVE=$(realpath "${1:?Usage: deploy-release.sh ARCHIVE.tar.gz}")
[[ -f "$ARCHIVE" ]] || { echo "Archive not found" >&2; exit 1; }
[[ -f "$PROJECT/shared/.env" ]] || { echo "Configure shared/.env before deployment" >&2; exit 1; }
mkdir -p "$PROJECT/releases" "$PROJECT/backups"
STAGING=$(mktemp -d "$PROJECT/releases/.staging-XXXXXX")
trap 'rmdir "$STAGING" 2>/dev/null || true' EXIT
tar -tzf "$ARCHIVE" | awk '/^\// || /(^|\/)\.\.(\/|$)/ {bad=1} END {exit bad}'
tar -xzf "$ARCHIVE" --no-same-owner --no-same-permissions -C "$STAGING"
RELEASE=$(tr -d '\r\n' < "$STAGING/RELEASE_ID")
[[ "$RELEASE" =~ ^[a-zA-Z0-9][a-zA-Z0-9_-]{0,80}$ ]] || { echo "Invalid release ID" >&2; exit 1; }
TARGET="$PROJECT/releases/$RELEASE"
[[ ! -e "$TARGET" ]] || { echo "Release already exists" >&2; exit 1; }
(cd "$STAGING" && node --test && node 脚本/stamp-version.mjs --check)
nginx -t
PREVIOUS=$(readlink -f "$PROJECT/current" || true)
BACKUP="$PROJECT/backups/$(date -u +%Y%m%dT%H%M%SZ)-$RELEASE"
mkdir -m 0700 "$BACKUP"
printf '%s\n' "$PREVIOUS" > "$BACKUP/previous-release"
systemctl stop "$SERVICE"
systemctl disable --now war-thunder-silver-box-worker.service 2>/dev/null || true
cp -a "$PROJECT/shared/data" "$BACKUP/data"
cp -a "$PROJECT/shared/.env" "$BACKUP/environment"
cp -L --preserve=mode,timestamps /etc/nginx/conf.d/box.gjntool.xyz.conf "$BACKUP/nginx.conf"
cp -L --preserve=mode,timestamps /etc/systemd/system/war-thunder-silver-box.service "$BACKUP/service.conf"
chmod 700 "$BACKUP"
# nginx can traverse the release and read public media via its internal alias.
chmod 0711 "$STAGING"
mv "$STAGING" "$TARGET"
trap - EXIT
sed -i -E '/^(RELEASE_ID|PUBLIC_DIR|PVP_[A-Z0-9_]+|RAID_[A-Z0-9_]+)=/d' "$PROJECT/shared/.env"
printf '\nLOCAL_ONLY=false\nSHARED_DATA_DIR=%s/shared/data\nTRUSTED_PROXIES=127.0.0.1,::1\n' "$PROJECT" >> "$PROJECT/shared/.env"
set -a
source "$PROJECT/shared/.env"
set +a
export SHARED_DATA_DIR="$PROJECT/shared/data" LOCAL_ONLY=false
unset RELEASE_ID
if ! (cd "$TARGET" && node 后端/migrate.mjs --apply); then
  echo "Migration failed. Service stopped; restore from $BACKUP using rollback-release.sh." >&2
  exit 1
fi
install -Dm 0644 "$TARGET/运维/nginx/box.gjntool.xyz.conf" "$PROJECT/system/nginx/box.gjntool.xyz.conf"
ln -sfnT "$PROJECT/system/nginx/box.gjntool.xyz.conf" /etc/nginx/conf.d/box.gjntool.xyz.conf
install -Dm 0644 "$TARGET/运维/systemd/war-thunder-silver-box.service" "$PROJECT/system/systemd/war-thunder-silver-box.service"
ln -sfnT "$PROJECT/system/systemd/war-thunder-silver-box.service" /etc/systemd/system/war-thunder-silver-box.service
systemctl daemon-reload
if ! nginx -t; then
  install -m 0644 "$BACKUP/nginx.conf" "$PROJECT/system/nginx/box.gjntool.xyz.conf"
  install -m 0644 "$BACKUP/service.conf" "$PROJECT/system/systemd/war-thunder-silver-box.service"
  systemctl daemon-reload
  echo "nginx validation failed. Restore from $BACKUP using rollback-release.sh." >&2
  exit 1
fi
ln -sfn "$TARGET" "$PROJECT/current.next"
mv -Tf "$PROJECT/current.next" "$PROJECT/current"
systemctl start "$SERVICE"
systemctl reload nginx
for attempt in $(seq 1 20); do
  if curl -fsS "http://127.0.0.1:${PORT:-3011}/api/health" | EXPECTED_RELEASE="$RELEASE" node -e 'let s=""; process.stdin.on("data",c=>s+=c); process.stdin.on("end",()=>{const h=JSON.parse(s);process.exit(h.status==="ok"&&!h.localOnly&&h.releaseId===process.env.EXPECTED_RELEASE?0:1)});'; then
    echo "Deployed $RELEASE. Backup: $BACKUP"
    exit 0
  fi
  sleep 1
done
echo "Health check failed. Restore from $BACKUP using rollback-release.sh." >&2
exit 1
