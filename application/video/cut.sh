#!/usr/bin/env bash
# Rebuild take-2-performance.mp4 from edl.txt.
# Video: shots from the iPhone and the screen recording, at 60 fps, 1920x1080.
# Audio: the screen recording's system audio only, mastered to -14 LUFS.
set -euo pipefail
cd "$(dirname "$0")"

TV=~/Downloads/take-2-tv-screen.mov
IP=~/Downloads/take-2-iphone.MOV
OFFSET=268.20            # TV time = iPhone time + OFFSET
FPS=60
OUT=take-2-performance.mp4
SEG=segments
mkdir -p "$SEG"
rm -f "$SEG"/*.mp4 "$SEG"/list.txt

# Snap a time to the 60 fps frame grid (frame index).
frame() { python3 -I -c "print(round($1*$FPS))"; }

SHOTS=()
while IFS= read -r l; do SHOTS+=("$l"); done < <(sed -e 's/#.*//' -e '/^[[:space:]]*$/d' edl.txt)
N=${#SHOTS[@]}
FIRST=""; LAST=""
i=0
for line in "${SHOTS[@]}"; do
  read -r src start end <<<"$line"
  f0=$(frame "$start"); f1=$(frame "$end"); nf=$((f1 - f0))
  [[ -z $FIRST ]] && FIRST=$f0
  LAST=$f1
  if [[ $src == iphone ]]; then
    in=$IP; ss=$(python3 -I -c "print(f'{$f0/$FPS - $OFFSET:.6f}')"); cover=""
  else
    in=$TV; ss=$(python3 -I -c "print(f'{$f0/$FPS:.6f}')")
    # Paint over the Mac's mouse pointer and orange recording dot (fixed, top right) in the page's background colour.
    cover="drawbox=x=1896:y=0:w=24:h=48:color=0x030509:t=fill,"
  fi
  name=$(printf '%s/%02d-%s.mp4' "$SEG" "$i" "$src")
  ffmpeg -v error -y -ss "$ss" -i "$in" -an \
    -vf "${cover}fps=$FPS,scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2,setsar=1,format=yuv420p" \
    -frames:v "$nf" -c:v libx264 -crf 12 -preset veryfast -r $FPS "$name"
  echo "file '$(basename "$name")'" >> "$SEG/list.txt"
  i=$((i + 1))
  progress take2-cut "$i" "$((N + 2))" "$src $start" "Cutting take 2" 2>/dev/null || true
done

START=$(python3 -I -c "print(f'{$FIRST/$FPS:.6f}')")
DUR=$(python3 -I -c "print(f'{($LAST-$FIRST)/$FPS:.6f}')")
FO=$(python3 -I -c "print(f'{$DUR-2:.6f}')")
AF="afade=t=in:d=1,afade=t=out:st=$FO:d=2"

# Loudness pass 1: measure the faded audio.
MEAS=$(ffmpeg -hide_banner -nostats -ss "$START" -t "$DUR" -i "$TV" -vn \
  -af "$AF,loudnorm=I=-14:TP=-1:LRA=20:print_format=json" -f null - 2>&1 | sed -n '/^{/,/^}/p')
get() { python3 -I -c "import json,sys; print(json.loads(sys.stdin.read())['$1'])" <<<"$MEAS"; }
LN="loudnorm=I=-14:TP=-1:LRA=20:linear=true:measured_I=$(get input_i):measured_TP=$(get input_tp):measured_LRA=$(get input_lra):measured_thresh=$(get input_thresh):offset=$(get target_offset)"
echo "measured: I=$(get input_i) TP=$(get input_tp) LRA=$(get input_lra)"
progress take2-cut "$((N + 1))" "$((N + 2))" "final encode" "Cutting take 2" 2>/dev/null || true

# Pass 2: join the shots, add fades and the mastered audio.
ffmpeg -v error -y -f concat -safe 0 -i "$SEG/list.txt" -ss "$START" -t "$DUR" -i "$TV" \
  -map 0:v -map 1:a \
  -vf "fade=t=in:d=1,fade=t=out:st=$FO:d=2" \
  -af "$AF,$LN,aresample=48000" \
  -c:v libx264 -crf 18 -preset slow -pix_fmt yuv420p -r $FPS \
  -c:a aac -b:a 320k -ar 48000 -movflags +faststart -t "$DUR" "$OUT"
progress take2-cut "$((N + 2))" "$((N + 2))" "done" "Cutting take 2" 2>/dev/null || true
echo "wrote $OUT ($DUR s, $N shots)"
