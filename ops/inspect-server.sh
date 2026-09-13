#!/usr/bin/env bash
set -Eeuo pipefail

PROJECT="/opt/war-thunder-silver-box-lottery"
echo "disk:"
df -h "$PROJECT"
echo "memory:"
free -h
echo "load:"
uptime
echo "services:"
systemctl --no-pager --full status war-thunder-silver-box-lottery.service war-thunder-silver-box-lottery-worker.service | sed -n '1,32p'
echo "shared data:"
du -sh "$PROJECT/shared/data" 2>/dev/null || true
