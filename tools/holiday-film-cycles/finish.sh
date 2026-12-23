set -e; cd "$(dirname "$0")"; export DIR=sh CREDIT="${CREDIT:-}"
node render.mjs fr 1920 1080 0-1129 2 0 > fa.log 2>&1 & A=$!; node render.mjs fr 1920 1080 0-1129 2 1 > fb.log 2>&1 & B=$!; wait $A; wait $B
ls fr/*.jpg | wc -l
ffmpeg -y -v error -framerate 30 -i fr/%05d.jpg -i ../holiday-film/score.wav -af "alimiter=limit=0.68:attack=4:release=90:level=false,afade=t=out:st=36.6:d=1.05" -c:v libx264 -preset slow -crf 20 -maxrate 14M -bufsize 28M -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -vf "scale=out_color_matrix=bt709:out_range=tv" -c:a aac -b:a 256k -ar 48000 -t 37.66 -movflags +faststart magic-scraper-holiday-film.mp4; ls -la magic-scraper-holiday-film.mp4
