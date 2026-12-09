# Application video

The documentation video for the CURRENTS 2027 application (submitted 2026-12-08).

**YouTube:** https://www.youtube.com/watch?v=NNoJV-W9D-4

5:29, 1080p60. A 4 s title card, a 46 s demonstration of the instrument, then take 2 of the
performance (4:39). The final cut is `take-2-with-intro.mp4` in this folder; it is git-ignored
(443 MB, over GitHub's 100 MB limit), so it exists only on Aaron's Mac and on YouTube.

## What is in it

| Time | Part | Picture | Sound |
|---|---|---|---|
| 0:00 | Title card (`title-card.svg`) | | silent |
| 0:04 | Demonstration | iPhone, cutting to the iPad's screen recording for one pad (0:17) and two pads (0:30) | iPhone, speech raised 12–18 dB, −16 LUFS |
| 0:50 | Performance | iPhone (about 2/3) and the Mac's screen recording (about 1/3) | the Mac's own output, −14 LUFS |

## Sources

Raw footage, recorded 2026-12-08, in `raw/` here (git-ignored, 2.6 GB; only on Aaron's Mac):

- `take-2-tv-screen.mov`: screen recording of the `?display` page with system audio. 9:41; the performance is 4:31–9:00.
- `take-2-iphone.MOV`: room camera, 4:42. TV time = iPhone time + 268.20 s (found by matching loudness envelopes; no drift).
- `intro-iphone.MOV`: room camera for the demonstration, 0:51.
- `intro-ipad-screen.MP4`: the iPad's screen recording (silent), 2:11. iPad time = iPhone time + 77.68 s (pads lighting vs. note onsets).

## Rebuilding

```bash
bash cut.sh      # edl.txt -> take-2-performance.mp4 (about 6 min)
bash intro.sh    # title card + intro-edl.txt + the performance -> take-2-with-intro.mp4
rsvg-convert -w 1920 title-card.svg -o title-card.png    # after editing the card's text
rsvg-convert -w 1280 thumbnail.svg -o thumbnail.png      # then: magick thumbnail.png -quality 90 thumbnail.jpg
```

Each edit list is one shot per line, `source start end`, in the sources' own seconds; edit it and
re-run the script. `cut.sh` paints over the Mac's mouse pointer and orange recording dot in every
screen shot (fixed, top right). Known and left alone: the iPhone's auto-exposure dims the room
during 1:00–1:15 of the performance, and the TV in the room shows each figure about 0.2 s after
the sound.

## YouTube description

```
Resonant Triads, for fluid and sine tones
Aaron Demby Jones, 2026. Multimedia performance for one player.

A real-time fluid, played from an iPad. The fluid's motion is a sum of 64 swirling patterns, each paired with a sine tone. Tapping a pad sets its pattern turning and its tone sounding; two or more patterns pass energy among themselves in groups of three, waking patterns and tones that were never touched. Sound and image are both drawn from the same 64 numbers, and nothing else.

0:00 Introduction
0:17 One pad: one shape, one tone
0:30 Two pads: the others wake
0:50 Performance
```
