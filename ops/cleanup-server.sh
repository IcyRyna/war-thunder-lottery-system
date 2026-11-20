#!/usr/bin/env bash
set -Eeuo pipefail

PROJECT="/opt/抽奖小助手"
RELEASES="$PROJECT/releases"
KEEP="${KEEP_RELEASES:-3}"
[[ "$KEEP" =~ ^[1-9][0-9]{0,3}$ ]] || { echo "Invalid KEEP_RELEASES" >&2; exit 1; }
dry=false
if [[ $# == 1 && $1 == --dry-run ]]; then dry=true
elif [[ $# != 0 ]]; then echo "Usage: $0 [--dry-run]" >&2; exit 2
fi
[[ "$(realpath -e "$RELEASES")" == "$RELEASES" ]]
declare -A protected
protect() {
  local path
  path=$(realpath -e -- "$1")
  [[ "$(dirname -- "$path")" == "$RELEASES" && -d "$path" ]]
  protected["$path"]=1
}
protect "$PROJECT/current"
if [[ -L "$PROJECT/.previous-release" ]]; then protect "$PROJECT/.previous-release"; fi
shopt -s nullglob
for marker in "$PROJECT"/backups/*/previous-release "$PROJECT"/backups/*.previous; do
  protect "$(cat -- "$marker")"
done
for unit in war-thunder-silver-box.service war-thunder-silver-box-worker.service; do
  pid=$(systemctl show "$unit" --property=MainPID --value)
  if [[ "$pid" =~ ^[1-9][0-9]*$ ]]; then protect "/proc/$pid/cwd"; fi
done

# Date/version in the release ID survives copying and directory moves.
mapfile -t names < <(find "$RELEASES" -mindepth 1 -maxdepth 1 -type d -printf '%f\n' | LC_ALL=C sort -Vr)
kept=0
for name in "${names[@]}"; do
  [[ "$name" =~ ^(silver-box-[0-9]{8}-[0-9]+|[0-9]{14}-(delta-)?[a-f0-9]+)$ ]] || continue
  dir="$RELEASES/$name"
  [[ ! -L "$dir" && -f "$dir/RELEASE_ID" && ! -L "$dir/RELEASE_ID" ]] || continue
  [[ "$(tr -d '\r\n' < "$dir/RELEASE_ID")" == "$name" ]] || continue
  if (( kept < KEEP )); then kept=$((kept+1)); continue; fi
  [[ -z "${protected[$dir]:-}" && "$(realpath -e "$PROJECT/current")" != "$dir" ]] || continue
  if awk -v p="$dir" '$5==p || index($5,p"/")==1 {found=1} END {exit !found}' /proc/self/mountinfo; then continue; fi
  [[ -z "$(find "$dir" -xdev -type f \( -name '.env' -o -name '*.sqlite*' -o -name 'accounts.json*' \) -print -quit)" ]] || continue
  printf 'Obsolete release: %s\n' "$dir"
  if ! "$dry"; then rm -rf --one-file-system -- "$dir"; fi
done
action=(-print)
if ! "$dry"; then action+=(-delete); fi
find /tmp -maxdepth 1 -type f -name 'war-thunder-silver-box-lottery-*.zip' -mtime +1 "${action[@]}"
find "$PROJECT/shared/logs" -xdev -type f -mtime +30 "${action[@]}"
