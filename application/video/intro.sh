#!/usr/bin/env bash
# Build intro.mp4 from intro-edl.txt, then join it to the locked performance cut
# as take-2-with-intro.mp4. Sound: the intro iPhone's own audio, cleaned, at -16 LUFS.
set -euo pipefail
cd "$(dirname "$0")"

IP=~/Downloads/intro-iphone.MOV
PAD=~/Downloads/intro-ipad-screen.MP4
OFFSET=77.68             # iPad time = iPhone time + OFFSET
FPS=60
PERF=take-2-performance.mp4
OUT=take-2-with-intro.mp4
SEG=intro-segments
mkdir -p "$SEG"
rm -f "$SEG"/*.mp4 "$SEG"/list.txt

frame() { python3 -I -c "print(round($1*$FPS))"; }
sec() { python3 -I -c "print(f'{$1:.6f}')"; }

SHOTS=()
while IFS= read -r l; do SHOTS+=("$l"); done < <(sed -e 's/#.*//' -e '/^[[:space:]]*$/d' intro-edl.txt)
N=${#SHOTS[@]}
FIRST=""; LAST=""; i=0
for line in "${SHOTS[@]}"; do
  read -r src start end <<<"$line"
  f0=$(frame "$start"); f1=$(frame "$end"); nf=$((f1 - f0))
  [[ -z $FIRST ]] && FIRST=$f0
  LAST=$f1
  if [[ $src == ipad ]]; then
    in=$PAD; ss=$(sec "$f0/$FPS + $OFFSET")
    # Drop the browser bar, keep every pad, centre on the page's own background.
    vf="crop=2752:1884:0:180,scale=-2:1080,pad=1920:1080:(ow-iw)/2:0:color=0x06070b"
  else
    in=$IP; ss=$(sec "$f0/$FPS")
    vf="scale=1920:1080"
  fi
  name=$(printf '%s/%02d-%s.mp4' "$SEG" "$i" "$src")
  ffmpeg -v error -y -ss "$ss" -i "$in" -an \
    -vf "fps=$FPS,$vf,setsar=1,format=yuv420p" \
    -frames:v "$nf" -c:v libx264 -crf 12 -preset veryfast -r $FPS "$name"
  echo "file '$(basename "$name")'" >> "$SEG/list.txt"
  i=$((i + 1))
  progress intro-cut "$i" "$((N + 3))" "$src $start" "Cutting the intro" 2>/dev/null || true
done

START=$(sec "$FIRST/$FPS")
DUR=$(sec "($LAST-$FIRST)/$FPS")
FO=$(sec "$DUR-0.5")
# Speech is ~17 dB under the notes in the room: raise only the talking stretches
# (times on the trimmed clip, 0 = iPhone 3.00) by 12 dB, ramping in the pauses.
w() { echo "clip((t-$1)/0.15,0,1)*clip(($2-t)/0.15,0,1)"; }
SPEECH="$(w 0 12.8)+$(w 16.6 25.2)+$(w 33.3 45.0)"
# The closing words were spoken softer still: 6 dB more there (18 dB in all).
AF="highpass=f=80,afftdn=nf=-25,volume='1+2.98*($SPEECH)+3.96*($(w 36.3 45.0))':eval=frame,afade=t=in:d=0.3,afade=t=out:st=$FO:d=0.5"

MEAS=$(ffmpeg -hide_banner -nostats -ss "$START" -t "$DUR" -i "$IP" -map 0:a:0 -vn \
  -af "$AF,loudnorm=I=-16:TP=-1:LRA=20:print_format=json" -f null - 2>&1 | sed -n '/^{/,/^}/p')
get() { python3 -I -c "import json,sys; print(json.loads(sys.stdin.read())['$1'])" <<<"$MEAS"; }
LN="loudnorm=I=-16:TP=-1:LRA=20:linear=true:measured_I=$(get input_i):measured_TP=$(get input_tp):measured_LRA=$(get input_lra):measured_thresh=$(get input_thresh):offset=$(get target_offset)"
echo "intro measured: I=$(get input_i) TP=$(get input_tp) LRA=$(get input_lra)"
progress intro-cut "$((N + 1))" "$((N + 3))" "intro encode" "Cutting the intro" 2>/dev/null || true

# Same encoder settings as the performance cut, so the two join without re-encoding.
ffmpeg -v error -y -f concat -safe 0 -i "$SEG/list.txt" -ss "$START" -t "$DUR" -i "$IP" \
  -map 0:v -map 1:a:0 \
  -vf "fade=t=in:d=0.5,fade=t=out:st=$FO:d=0.5" \
  -af "$AF,$LN,aresample=48000" \
  -c:v libx264 -crf 18 -preset slow -pix_fmt yuv420p -r $FPS \
  -c:a aac -b:a 320k -ar 48000 -ac 2 -t "$DUR" intro.mp4
progress intro-cut "$((N + 2))" "$((N + 3))" "joining" "Cutting the intro" 2>/dev/null || true

# Title card: 4 s from title-card.png (rendered from title-card.svg with rsvg-convert), silent.
ffmpeg -v error -y -loop 1 -framerate $FPS -i title-card.png -f lavfi -i anullsrc=r=48000:cl=stereo \
  -vf "fade=t=in:d=0.5,fade=t=out:st=3.3:d=0.7,format=yuv420p" -frames:v $((4 * FPS)) -t 4 \
  -c:v libx264 -crf 18 -preset slow -pix_fmt yuv420p -r $FPS -c:a aac -b:a 320k -ar 48000 -ac 2 card.mp4

printf "file 'card.mp4'\nfile 'intro.mp4'\nfile '%s'\n" "$PERF" > join.txt
ffmpeg -v error -y -f concat -safe 0 -i join.txt -c copy -movflags +faststart "$OUT"
progress intro-cut "$((N + 3))" "$((N + 3))" "done" "Cutting the intro" 2>/dev/null || true
echo "wrote intro.mp4 ($DUR s) and $OUT"
