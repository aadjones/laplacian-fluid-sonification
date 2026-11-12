# Control ideas (running notes)

Started 2026-11-12, after Aaron first played the restarted piece. Nothing here is decided
or built. The plan is to pick **one** idea carefully and try it. Check any idea against the
one rule in `CLAUDE.md` first: a layout or a gesture is fine, state outside `w` is not.

## What Aaron found on playing it

- The fluid looks compelling. The white nodal lines are sometimes a little thick.
- The 8x8 grid makes sense **spatially**: right raises the ripple count one way, up raises
  it the other way.
- The grid makes little sense **musically**. You cannot predict the pitch of a pad, so a
  musician cannot noodle. Many pads sound less than 100 cents apart.
- The stir is interesting to watch, but nearly always ends with the energy bunched in the
  low modes.

## The open problem

**Marry a layout a musician can read with a layout that shows the space.**

Aaron wants the audio surface to have a real geometric logic a musician already knows:
GeoShred's stacked fourths, a piano keyboard, or something as clear as those. Lighting the
in-scale pads on the spatial grid did not appeal, because the geometry stays unmusical. The
difficulty is that a musical geometry scrambles the spatial one.

Sharpened on 2026-11-12: it must be **one surface that reads for a visual artist and for a
musician alike**. Someone may only want to shape the picture and let the sound follow, so
a separate musical keyboard (idea 7) is out of favour. A geometry native to the material is
acceptable if it becomes clear quickly.

## Facts about the pitches (computed, not listened to)

`f = 110·√((i²+j²)/2)` Hz, so the range is A2 (110 Hz) to A5 (880 Hz), three octaves.

- **Pitch is distance from the (1,1) corner.** Equal-pitch pads lie on quarter circles.
- **64 pads, 34 pitches.** Every pad (i,j) has a twin (j,i) at the same pitch. Two more
  unisons are accidental: (1,7)=(5,5) and (1,8)=(4,7).
- **The pitches crowd upward.** A2–A3 has 2 pitches, A3–A4 has 9, A4–A5 has 22, with steps
  as small as 12 cents.
- **Each spoke from the corner is an exact harmonic series**: (1,1)×n has 8 notes, (1,2)×n
  has 4, and (1,3), (1,4), (2,3), (3,4) have 2 each.
- **An interval between two modes is half the just interval between their `i²+j²` values.**
  A 2:1 ratio gives a tritone, 5:4 gives 193 cents, 9:4 gives a pure fifth.
- **41 pads (22 pitches) are within 15 cents of equal temperament at A=440.**
- **The top octave is nearly chromatic.** A4 to A5 has every note except A♯ within 15 cents.
  These are also the shortest notes (see "High notes are short" in `CLAUDE.md`).
- **The systematic core** is the modes where `i²+j²` has only the factors 2, 3 and 5. They
  are in tune with each other, not just near the piano: A, B, C, C♯, E, F, G (A minor with
  no D, plus a major third), 25 pads.

Full table. "Off" is cents from equal temperament. Twins (j,i) are not listed.

| i²+j² | Cents above A2 | Note | Off | Modes |
|---|---|---|---|---|
| 2 | 0 | A2 | 0 | (1,1) |
| 5 | 793 | F3 | −7 | (1,2) |
| 8 | 1200 | A3 | 0 | (2,2) |
| 10 | 1393 | B3 | −7 | (1,3) |
| 13 | 1620 | C♯4 | +20 | (2,3) |
| 17 | 1852 | E4 | −48 | (1,4) |
| 18 | 1902 | E4 | +2 | (3,3) |
| 20 | 1993 | F4 | −7 | (2,4) |
| 25 | 2186 | G4 | −14 | (3,4) |
| 26 | 2220 | G4 | +20 | (1,5) |
| 29 | 2315 | G♯4 | +15 | (2,5) |
| 32 | 2400 | A4 | 0 | (4,4) |
| 34 | 2452 | A♯4 | −48 | (3,5) |
| 37 | 2526 | A♯4 | +26 | (1,6) |
| 40 | 2593 | B4 | −7 | (2,6) |
| 41 | 2615 | B4 | +15 | (4,5) |
| 45 | 2695 | C5 | −5 | (3,6) |
| 50 | 2786 | C♯5 | −14 | (1,7) (5,5) |
| 52 | 2820 | C♯5 | +20 | (4,6) |
| 53 | 2837 | C♯5 | +37 | (2,7) |
| 58 | 2915 | D5 | +15 | (3,7) |
| 61 | 2958 | D♯5 | −42 | (5,6) |
| 65 | 3013 | D♯5 | +13 | (1,8) (4,7) |
| 68 | 3052 | E5 | −48 | (2,8) |
| 72 | 3102 | E5 | +2 | (6,6) |
| 73 | 3114 | E5 | +14 | (3,8) |
| 74 | 3126 | E5 | +26 | (5,7) |
| 80 | 3193 | F5 | −7 | (4,8) |
| 85 | 3246 | F5 | +46 | (6,7) |
| 89 | 3285 | F♯5 | −15 | (5,8) |
| 98 | 3369 | G5 | −31 | (7,7) |
| 100 | 3386 | G5 | −14 | (6,8) |
| 113 | 3492 | G♯5 | −8 | (7,8) |
| 128 | 3600 | A5 | 0 | (8,8) |

## Position taken so far

- **Choose and rearrange pads; do not retune.** Snapping pitches to equal temperament would
  break the exact harmonic series in each family for a gain of at most 15 cents.
- **A layout does not touch the one rule.** It is a control surface. Several layouts over
  the same 64 modes, some for sound and some for space, are legitimate.
- **Borrow GeoShred's surface, not its sound.** Slides, many fingers and a readable layout
  transfer. A plucked-string voice is the road back to the hammer and the bow.

## Layout ideas

1. **In-key lighting on the spatial grid.** Mark the in-tune pads, dim the rest. Cheapest.
   Aaron is lukewarm: the geometry is still unmusical.
2. **Fan.** A quarter disc: distance from the corner is pitch (log-spaced, so octaves are
   equal), angle is the direction of the ripples. Out along a spoke climbs a harmonic
   series; along an arc the pitch holds and the shape changes. The only idea so far that
   keeps both meanings in one geometry, but it is not a geometry musicians already know.
   **Leading candidate, as a "fan fretboard":** it is the existing grid with its rows and
   columns bent, not a new arrangement. Draw one arc per semitone as frets (octave arcs
   heavier and labelled), so a pad on a fret is in tune and a pad between frets is a bell
   tone. One sentence covers both readers: farther out is finer and higher; around the arc
   turns the grain and keeps the note. Pads shrink outward, as the ripples do. Known costs:
   a scale zigzags in angle, the inner two octaves are sparse, and rim pads are small.
   **Built as an option on 2026-11-12** (`src/layout/fan.ts`; F switches, `?fan` starts in
   it), with round pads. Measured with the fan 702 px square: pads run from 84 px at the
   corner to 27 px at the rim. Screenshots in `tools/renders/fan2-*.png`.
   **Aaron's first reaction (2026-11-12):** likes the shape, "or at least the basic
   direction it seems to go in". Not a final verdict; he had not yet played it at length.
3. **Harp of families.** Each row is one harmonic series, like natural harmonics along a
   string. Only the (1,1) family is rich (8 notes); most have 1 or 2.
4. **Piano octave.** A4 to A5 laid out as a keyboard, 11 of 12 notes, with the sparse lower
   notes as a bass row. Familiar, but lives in the short-lived top octave and mixes pads
   that are up to 30 cents off from each other.
5. **Stacked fourths, as in GeoShred.** Not yet worked out. The concern: that grid wants
   several chromatic octaves and the modes supply one, so most cells would be empty.
6. **Merged twins.** In any sound-first layout, (i,j) and (j,i) share one key. Pressing it
   could drive both, which draws the symmetric figure of a square Chladni plate.
7. **Two linked surfaces.** A musical keyboard for the hands, with the spatial grid kept as
   a display that lights the mode each key plays, so the correspondence can be learned.

## Stir ideas

A drag is a broad push, so it reaches only the large slow modes. On a multi-touch surface
the hand can set the scale. Both of these are still local pushes on the fluid.

- **Pinch width sets push width.** A tight two-finger twist reaches smaller eddies; a
  palm-wide stir drives the low ones.
- **Opposed fingers make a shear.** Two fingers moving in opposite directions drive
  (1,2)-like shapes; four alternating drive higher ones. The hand becomes the mode shape.
- **A circular stir patch** on the controller, as Aaron suggested.

## iPad as the controller

Replaces the parked Web MIDI pad idea as the leading candidate. The page already takes
pointer input, so the first test is to open the dev server on an iPad over Wi-Fi and see
what breaks. Unchecked: whether Safari on iPad runs the renderer.

Aaron's point in favour: moving the pads onto the iPad frees the whole projected screen for
the fluid.

**First cut built 2026-11-12** (`src/link.ts`, relay in `vite.config.ts`): `?display` is the
projected page (plate only, needs one click to switch the sound on), `?controller` is the
iPad page (fan plus a blank square to stir on; `?controller&grid` for the grid). Verified
between two pages on one machine: a pad and a stir on the controller reach the display's
fluid, and pad glow comes back. Not yet tried on a real iPad; lag over Wi-Fi is unmeasured.

**Tried on Aaron's iPad the same day: "it works great".** His notes:

- Stir belongs on the right, pads on the left: the right is the bow arm, the left frets.
  Done.
- The blank stir square does not read as a control. It needs a better look. Answered the
  same day by making it a small live copy of the plate: the display sends the fluid's 64
  numbers about 20 times a second and the controller draws them with the same renderer.
  Verified between two pages on one machine (figure and dye match the display, 60 fps),
  then on Aaron's iPad: Safari draws it, and he reports it smooth. On a device that
  cannot draw it, the square stays blank, says why in small text, and still stirs.
- A finger gliss through the pads would be good, but do not build gestures one at a time.
  Map the space of gestures first (next section).
- Found while mapping: the iPad has no way to mute everything, since that is the Escape key.
  Fixed with a "mute" pad in the fan's empty corner.
- Order agreed for trying gestures, one at a time: the gliss first ("people will try it").
- Nodal line thickness: left alone for now, by Aaron's choice.

### Gesture space (mapped 2026-11-12, nothing built)

What a finger gives: where it is, how long it stays, how it moves, how many fingers and
how they are arranged. No pressure from a finger in Safari (an Apple Pencil has it); touch
size is unverified. Every gesture must end as a change to `w` and nothing else.

On the pads:

| Gesture | Meaning | State |
|---|---|---|
| Tap a dark pad | sound that mode | built |
| Hold | keep pushing, up to a second | built |
| Tap a lit pad | mute that mode | built |
| Several fingers | chord | built |
| Slide across pads (gliss) | each pad entered is pushed while the finger is over it | built 2026-11-12 |
| Twist, or some other handed gesture | choose the mode's sign (which way it turns) | idea; the twist on the plate now reaches negative signs, but not one chosen mode |
| Tap the "mute" pad in the fan's empty corner | mute everything | built 2026-11-12; fan only, the grid has no corner for it |

The gliss needs one decision, not new machinery: tap, hold and gliss all become "a finger
pushes whatever pad it is over, for as long as it is over it". The conflict is mute. Rule
proposed: only a finger landing on a lit pad mutes; a finger sliding onto one always
pushes. Out along a spoke is then a harmonic arpeggio, along an arc is one pitch changing
shape, and any long gliss wakes many modes at once, so it is also a wash.

**Built 2026-11-12 with that rule**, and tried on Aaron's iPad. Two things were settled in
the building: a slide tops a pad up to one press instead of adding a press (or a finger on
a border pumps two modes), and the line between two move events is traced so a fast finger
misses nothing. Measured: one jump from (1,1) to (4,4) struck all four pads on the spoke; 30
wiggles across a border left the two pads at 196 and 105.

Sign is a hidden dimension. Every press adds a positive amount, so the pads can never play
a mode turning the other way, and a mirror pair played with opposite signs draws a
different figure from the same pair played alike.

On the plate (the stir square):

| Gesture | Meaning | State |
|---|---|---|
| Drag | broad push along the drag | built, one finger |
| Several fingers dragging | several pushes | idea |
| Pinch width | width of the push, so a tight gesture reaches smaller eddies | idea |
| Two fingers in opposite directions | shear | idea |
| Two-finger twist | spin the fluid under the hand | built 2026-11-12; fixed width, finger spacing ignored |
| A finger held still | pin: damp the fluid at that point | idea |
| Tap | point kick | rejected earlier: it excites every mode at once |

The pin is the plate's own gesture. On a real Chladni plate a fingertip forces a still
point, and only the figures with a line through that point survive; on a string the same
touch gives a harmonic. A moving finger pushes and a still finger currently does nothing,
so the slot is free. It needs the plate to be visible under the finger, which is a second
reason to make the stir square a small live picture of the plate.

The twist, measured on the display's fluid from simulated touches (a press is 100): a
quarter turn clockwise at the centre gave (1,1) +130 with (1,3) and (3,1) at −47; the same
turn anticlockwise gave the mirror image; in one quadrant it gave (1,1), (1,2), (2,1) and
(2,2) all near 60.

**The record (Aaron's idea, 2026-11-12, not built).** Draw the stir patch as an abstract
disc, like a DJ's record, instead of a copy of the plate. For it: it reads as a control at
once, it suits the bow arm, and spinning either way is the natural way to choose a sign.
Radius could set the width of the twist. Against it: it loses position (a stroke across the
middle, a twist in a quadrant, the pin), and people will expect speed to bend pitch, which
the fluid cannot do. The trap is a platter with inertia of its own, which would be a memory
outside `w`. The way round: the platter turns at the fluid's own net rotation, read from
`w`, so it coasts because the fluid coasts and a flat hand is a brake. The two-finger twist
was built first as the record's gesture without the redesign. If the twist turns out to be
what the right hand mostly does, the record has earned its place.

Warnings from the previous instrument: no gesture may latch, sustain without a finger, or
schedule anything. Tilting the iPad would be a uniform push, which does nothing in a
closed box.

No iPad app is needed. The plan as first written: a second web page (the controller) that
shows only the pads and a stir patch and sends each touch to the projected page, which
applies it to the fluid exactly as a local touch. For a first test the dev server can carry
the messages itself (Vite's `import.meta.hot.send` and `server.ws`, already installed), so
no new dependency. The installation would later need a small relay of its own, since the
dev server is not for production. The fluid, picture and sound stay on the projector
machine only.

## Nodal line thickness

Unexamined guess: the line is drawn wherever rotation is near zero, so it widens where the
field is shallow. Dividing by the local slope would give a constant width. Read the shader
in `src/viz/gpuRenderer.ts` before trusting this.
