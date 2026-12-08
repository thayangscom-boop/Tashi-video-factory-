#!/bin/bash
# Synod v2 finish: grade (no captions) -> 60 fps interpolation -> captions -> encode. Resumable.
set -e
cd "$(dirname "$0")/.."
for r in "0 481" "482 963" "964 1445" "1446 1925"; do NOCAP=1 python3 post.py $r & done; wait
echo "post_nc $(ls out/post_nc | wc -l)"
if [ ! -f out/p60.done ]; then
  rm -rf out/p60; mkdir -p out/p60
  ffmpeg -v error -y -framerate 30 -i out/post_nc/f_%04d.jpg -vf "minterpolate=fps=60:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1:scd=fdiff:scd_threshold=8" -q:v 2 -start_number 0 out/p60/f_%05d.jpg
  touch out/p60.done
fi
N=$(ls out/p60 | wc -l); echo "p60 $N"
q=$(( (N + 3) / 4 ))
for i in 0 1 2 3; do python3 cap60.py $((i*q)) $(( (i+1)*q - 1 )) & done; wait
echo "post60 $(ls out/post60 | wc -l)"
ffmpeg -v error -y -framerate 60 -i out/post60/f_%05d.jpg -i out/mix.wav -map 0:v -map 1:a -c:v libx264 -preset slow -crf 18 -maxrate 11M -bufsize 22M -pix_fmt yuv420p -profile:v high -r 60 -c:a aac -b:a 192k -shortest -movflags +faststart deliver/synod_v2.mp4
ls -la deliver/synod_v2.mp4; echo FINISH DONE
