#!/bin/bash
# ./snap.sh <positions> <columns> [shot list]: build, render stills with 4 workers, tile them
npm run build --silent && node render.js cues || exit 1
rm -rf build/snaps
for w in 0 1 2 3; do ONLY=$3 timeout 280 node render.js snaps $1 $w/4 2>&1 | head -12 & done; wait
ffmpeg -loglevel error -y -pattern_type glob -i 'build/snaps/*.jpg' -vf "scale=270:-2,tile=$2" -frames:v 1 build/sheet.jpg
