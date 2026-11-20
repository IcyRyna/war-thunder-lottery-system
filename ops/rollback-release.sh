#!/usr/bin/env bash
set -Eeuo pipefail
PROJECT=/opt/抽奖小助手
BACKUP=$(realpath "${1:?Usage: rollback-release.sh BACKUP_DIRECTORY}")
[[ "$BACKUP" == "$PROJECT/backups/"* && -d "$BACKUP/data" ]] || { echo "Invalid backup directory" >&2; exit 1; }
PREVIOUS=$(realpath -e -- "$(cat "$BACKUP/previous-release")")
[[ "$PREVIOUS" == "$PROJECT/releases/"* && -d "$PREVIOUS" ]] || { echo "Previous release is unavailable" >&2; exit 1; }
systemctl stop war-thunder-silver-box.service
FAILED="$PROJECT/backups/failed-$(date -u +%Y%m%dT%H%M%SZ)"
mkdir -p "$FAILED"
mv "$PROJECT/shared/data" "$FAILED/data"
cp -a "$BACKUP/data" "$PROJECT/shared/data"
cp -a "$BACKUP/environment" "$PROJECT/shared/.env"
if [[ -f "$BACKUP/nginx.conf" ]]; then
  install -Dm 0644 "$BACKUP/nginx.conf" "$PROJECT/system/nginx/box.gjntool.xyz.conf"
  ln -sfnT "$PROJECT/system/nginx/box.gjntool.xyz.conf" /etc/nginx/conf.d/box.gjntool.xyz.conf
fi
nginx -t
ln -sfn "$PREVIOUS" "$PROJECT/current.next"
mv -Tf "$PROJECT/current.next" "$PROJECT/current"
systemctl start war-thunder-silver-box.service
systemctl reload nginx
echo "Restored $PREVIOUS. Newer data retained at $FAILED/data"
