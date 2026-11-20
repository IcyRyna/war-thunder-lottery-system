#!/usr/bin/env bash
set -Eeuo pipefail

PROJECT="/opt/抽奖小助手"
echo "disk:"
df -h "$PROJECT"
echo "memory:"
free -h
echo "load:"
uptime
echo "services:"
systemctl --no-pager --full status war-thunder-silver-box.service | sed -n '1,32p'
echo "shared data:"
du -sh "$PROJECT/shared/data" 2>/dev/null || true
