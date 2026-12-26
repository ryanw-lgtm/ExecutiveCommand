#!/usr/bin/env bash
# scripts/patch.sh s1e07 8 : re-render one 120-frame piece of a finished episode and splice it in. Sound is untouched.
set -euo pipefail
cd "$(dirname "$0")/.."
id=$1; part=$2; ID=${id^^}; d=out/.parts-$ID; final=out/final/$id.mp4; p=$(printf %03d "$part")
ONLY=$part node scripts/render-video.ts "$ID" /dev/null 1 18 | grep -viE 'memory|docker|Tab' || true
test -f "$d/$p.mp4"
a=$((part * 120)); b=$((a + 120))
ffmpeg -v error -y -i "$final" -map 0:v -c copy -f segment -segment_frames $a,$b -reset_timestamps 1 -segment_format_options video_track_timescale=90000 "$d/seg%d.mp4"
printf "file 'seg0.mp4'\nfile '$p.mp4'\nfile 'seg2.mp4'\n" > "$d/list.txt"
ffmpeg -v error -y -f concat -safe 0 -i "$d/list.txt" -i "$final" -map 0:v -map 1:a -c copy -movflags +faststart "$d/new.mp4"
old=$(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 "$final")
new=$(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 "$d/new.mp4")
echo "$id frames before $old after $new"; test "$old" = "$new"
ffmpeg -v error -i "$d/new.mp4" -f null - 2>&1 | { ! grep . ; }  # stop if any timestamp is off
cp "$final" "out/$id-before-patch.mp4"
mv "$d/new.mp4" "$final"; rm -rf "$d"
