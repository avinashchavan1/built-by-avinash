#!/bin/bash
set -eo pipefail
cd "$(dirname "$0")"
tmp=$(mktemp -d)
trap 'rm -f "$tmp/render"; rmdir "$tmp"' EXIT
c++ -O3 -std=c++17 eclipse.cpp -o "$tmp/render"
"$tmp/render" | ffmpeg -loglevel error -y -f rawvideo -pix_fmt rgb24 -s 1144x480 -framerate 24 -i - -f lavfi -i 'aevalsrc=0.07*sin(2*PI*55*t)+0.04*sin(2*PI*82.5*t)+0.025*sin(2*PI*165*t+sin(2*PI*t/9)*4):d=18:s=44100' -c:v libx264 -preset veryfast -crf 18 -pix_fmt yuv420p -movflags +faststart -c:a aac trailer.mp4
for n in 6 94;do
 time=4; if [ "$n" = 94 ];then time=13;fi
 ffmpeg -loglevel error -y -ss "$time" -i trailer.mp4 -vf "crop=320:480:if(lt($n\,8)\,235\,573):0,scale=536:804" -frames:v 1 -q:v 2 "$n.jpg"
done
