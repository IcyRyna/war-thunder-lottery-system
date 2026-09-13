#!/usr/bin/env bash
set -Eeuo pipefail

PROJECT="/opt/war-thunder-silver-box-lottery"
mkdir -p "$PROJECT/releases" "$PROJECT/shared/data" "$PROJECT/shared/logs" "$PROJECT/shared/.locks" "$PROJECT/shared/leases"
touch "$PROJECT/shared/.env"
chmod 600 "$PROJECT/shared/.env"
install -m 0644 ops/systemd/war-thunder-silver-box-lottery.service /etc/systemd/system/war-thunder-silver-box-lottery.service
install -m 0644 ops/systemd/war-thunder-silver-box-lottery-worker.service /etc/systemd/system/war-thunder-silver-box-lottery-worker.service
install -m 0644 ops/nginx/box.gjntool.xyz.conf /etc/nginx/conf.d/box.gjntool.xyz.conf
nginx -t
systemctl daemon-reload
systemctl enable war-thunder-silver-box-lottery.service war-thunder-silver-box-lottery-worker.service
echo "Lottery server initialized: $PROJECT"
