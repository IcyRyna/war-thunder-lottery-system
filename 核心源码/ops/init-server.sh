#!/usr/bin/env bash
set -Eeuo pipefail

PROJECT="/opt/抽奖小助手"
OPS=$(cd -- "$(dirname -- "$0")" && pwd)
mkdir -p "$PROJECT/releases" "$PROJECT/shared/data" "$PROJECT/shared/logs" "$PROJECT/shared/.locks" "$PROJECT/shared/leases"
touch "$PROJECT/shared/.env"
chmod 600 "$PROJECT/shared/.env"
install -Dm 0644 "$OPS/systemd/war-thunder-silver-box.service" "$PROJECT/system/systemd/war-thunder-silver-box.service"
install -Dm 0644 "$OPS/nginx/box.gjntool.xyz.conf" "$PROJECT/system/nginx/box.gjntool.xyz.conf"
ln -sfnT "$PROJECT/system/systemd/war-thunder-silver-box.service" /etc/systemd/system/war-thunder-silver-box.service
ln -sfnT "$PROJECT/system/nginx/box.gjntool.xyz.conf" /etc/nginx/conf.d/box.gjntool.xyz.conf
nginx -t
systemctl daemon-reload
systemctl enable war-thunder-silver-box.service
systemctl disable --now war-thunder-silver-box-worker.service 2>/dev/null || true
echo "Lottery server initialized: $PROJECT"
