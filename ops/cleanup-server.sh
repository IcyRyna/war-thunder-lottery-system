#!/usr/bin/env bash
set -Eeuo pipefail

PROJECT="/opt/war-thunder-silver-box-lottery"
RELEASES="$PROJECT/releases"
KEEP="${KEEP_RELEASES:-3}"
mapfile -t releases < <(find "$RELEASES" -mindepth 1 -maxdepth 1 -type d -printf '%T@ %p\n' 2>/dev/null | sort -nr | tail -n +$((KEEP + 1)) | cut -d' ' -f2-)
for release in "${releases[@]}"; do rm -rf "$release"; done
find /tmp -maxdepth 1 -type f -name 'war-thunder-silver-box-lottery-*.zip' -mtime +1 -delete
find "$PROJECT/shared/logs" -type f -mtime +30 -delete 2>/dev/null || true
echo "Lottery cleanup complete"
