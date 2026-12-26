#!/usr/bin/env bash
# scripts/render.sh s1e01 final|rough : build, mix, render, then report the technical checks.
set -euo pipefail
cd "$(dirname "$0")/.."
id=$1; mode=${2:-final}; ID=${id^^}
node scripts/build-episodes.ts "$id"
node scripts/mix-audio.ts "$id" | head -1
mkdir -p out/final out/rough
if [ "$mode" = final ]; then out=out/final/$id.mp4; args="1 18"; else out=out/rough/$id.mp4; args="0.5 22"; fi
node scripts/render-video.ts "$ID" "out/$id.tmp.mp4" $args
# Keep the mastered audio exactly as mixed.
ffmpeg -v error -y -i "out/$id.tmp.mp4" -i "public/$id.wav" -map 0:v -map 1:a -c:v copy -c:a aac -aac_coder fast -b:a 256k -shortest -movflags +faststart "$out"
rm "out/$id.tmp.mp4"
ffprobe -v error -select_streams v -show_entries stream=width,height,r_frame_rate,duration -of csv=p=0 "$out"
ffmpeg -hide_banner -nostats -i "$out" -vn -af ebur128=peak=true -f null - 2>&1 | grep -E '^\s+(I|Peak):'
ffmpeg -v error -y -i "$out" -vf "fps=1/3:start_time=0:round=up,scale=222:-1,tile=9x4:padding=4" -frames:v 1 -q:v 3 "out/$id-sheet.jpg"
ls -lh "$out" | awk '{print $5, $9}'
