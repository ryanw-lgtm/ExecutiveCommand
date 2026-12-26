#!/usr/bin/env bash
# scripts/render-queue.sh s1e03 s1e04 ... : full-size render of each episode once its voices are recorded. Skips done ones.
cd "$(dirname "$0")/.."
for id in "$@"; do
  while ! { [ -f "episodes/generated/$id.voice.json" ] && ! grep -q '"key":"guess"' "episodes/generated/$id.voice.json"; } || pgrep -f 'make-voices.ts '"$id" >/dev/null; do sleep 10; done
  if pgrep -f make-voices.ts >/dev/null; then jobs=1; else jobs=3; fi
  echo "== $id $(date +%T) jobs=$jobs"
  JOBS=$jobs scripts/render.sh "$id" final 2>&1 | grep -v -iE 'memory|Detected|docker|Tab 0'
done
echo "queue done $(date +%T)"
