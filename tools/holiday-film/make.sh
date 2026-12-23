set -e; cd "$(dirname "$0")"; [ -f score.wav ] || node score.mjs score.wav
: "${CREDIT:=}"; export CREDIT      # the small line on the last card
for k in "wide 1920 1080" "tall 1080 1920"; do set -- $k
  node render.mjs fr-$1 $2 $3 0-1129 2 0 > log-$1-a.txt 2>&1 & A=$!
  node render.mjs fr-$1 $2 $3 0-1129 2 1 > log-$1-b.txt 2>&1 & B=$!
  wait $A; wait $B
  ffmpeg -y -v error -framerate 30 -i fr-$1/%05d.jpg -i score.wav -af "alimiter=limit=0.8:attack=4:release=90:level=false,afade=t=out:st=36.6:d=1.05" -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -vf "scale=out_color_matrix=bt709:out_range=tv" -c:a aac -b:a 256k -ar 48000 -t 37.66 -movflags +faststart magic-scraper-holiday-film-$1.mp4
done
