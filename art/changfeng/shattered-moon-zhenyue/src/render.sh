#!/usr/bin/env bash
# Usage from any directory: bash path/to/src/render.sh [destination]
set -euo pipefail
out="${1:-$(dirname "$0")/..}"
mkdir -p "$out"
out="$(cd "$out" && pwd)"
cd "$(dirname "$0")"
export OPENBLAS_NUM_THREADS=1
python3 fracture.py
python3 hilt.py
python3 inlay.py
python3 audio.py
g++ -O3 -std=c++17 sky.cpp -o sky
./sky
g++ -O3 -std=c++17 -ffast-math -march=native -fopenmp film.cpp -o film
g++ -O3 -std=c++17 -ffast-math -march=native -fopenmp geometry.cpp -o check-geometry
./check-geometry
# 2x2 spatial sampling, 60 distinct poses per second. Direct H.264 and stereo AAC export.
target="$out/shattered-moon-zhenyue"
./film 3840 | ffmpeg -hide_banner -loglevel warning -nostdin -f rawvideo -pix_fmt rgb24 -s 3840x2160 -framerate 60 -i pipe:0 -i sfx.wav \
  -vf 'scale=1920:1080:flags=lanczos:out_color_matrix=bt709:out_range=tv,format=yuv420p' \
  -c:v libx264 -preset medium -crf 18 -threads 4 -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -c:a aac -b:a 320k -movflags +faststart -y "$target.mp4"
python3 verify.py "$out"
