#!/bin/bash
# encode frames + mix, then check the file
O=emu_war_v1.mp4
ffmpeg -loglevel error -y -framerate 30 -i build/frames/%05d.jpg -i build/mix.wav -c:v libx264 -preset fast -crf 19 -maxrate 11M -bufsize 22M -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -vf scale=out_color_matrix=bt709:out_range=tv -c:a aac -b:a 256k -shortest -movflags +faststart $O
ls -lh $O; ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,duration,nb_frames -of compact $O
ffmpeg -hide_banner -nostats -i $O -af ebur128=peak=true -vf blackdetect=d=0.1 -f null - 2>&1 | grep -E "^ +(I|Peak):|black_start"
ffmpeg -loglevel error -y -i $O -vf "fps=1,scale=200:-2,tile=11x6" -frames:v 1 build/final.jpg
