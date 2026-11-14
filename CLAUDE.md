# CLAUDE.md

## What this is

A Chladni plate made of fluid. A real-time 2D fluid built on Laplacian eigenfunctions
(De Witt et al.), where every shape has a sound and every sound has a shape. It descends
from Aaron's 2017 dissertation, *Seeing and Hearing Fluid Subspaces*.

**The one rule: the fluid's state `w` is the only state.** The picture is drawn from it and
the sound is read from it. The synthesis may be anything, but what plays, when, how loud
and with what spectrum must come from the fluid. Nothing is triggered, scheduled or
remembered outside `w`.

Before adding anything, check it against that rule. The piece was restarted from scratch on
2026-11-11 because the previous instrument grew a hammer, a bow, sustain, stacks and a
memory, each a reasonable fix, until it was a modal synth with a fluid beside it. That
version is preserved on the branch `fluid/physics-audio-overhaul`; `main` is this one.

## Commands

```bash
npm install
npm run dev           # Vite dev server
npm run build         # Type check + production build
npm test              # 43 tests (vitest)
node tools/measure.mjs <label>     # record a fixed 110 s phrase played on the pads (dev server running)
node tools/compare.mjs <a> <b>     # print two renders side by side
```

## Source

- `src/sim/basis.ts` — eigenfunction basis, ij pair ordering, analytic structure tensor
- `src/sim/fluid.ts` — `FluidSim`: step loop, velocity and vorticity reconstruction, `injectImpulse` (a point kick), `push` (a broad stir), `twist` (a broad turning force)
- `src/viz/gpuRenderer.ts` — WebGL 2. Given `w` each frame, it evaluates the modes per pixel: the figure (bright lines where rotation is zero, warm/cool tint, fading with the fluid), dye on a 1024 grid, and 262,144 particles leaving fading trails
- `src/audio/sonifier.ts` — one sine per mode at `f = base·√(λ/λmin)`, loudness from `w`, then one gain and a soft tanh ceiling. The gain is set so the measure phrase comes out near −14 LUFS
- `src/audio/breath.ts` — the breath voice, an experiment as of 2026-11-13: one noise source through two band-pass filters per mode (`BREATH_Q` = 15), each matched in level to that mode's sine. V switches voice live; `?voice=breath` starts in it. Measured −14.3 LUFS on the measure phrase against −14.8 for sines; a breath note keeps 99% of its energy within two semitones of its pitch. On first listen (2026-11-13) Aaron preferred the sines and asked to keep breath around a while before deleting it and the switch
- `src/audio/amplitude.ts` — L1 shape and peak-referenced loudness (the dissertation's eq. 2)
- `src/main.ts` — the page: the plate, which is watched and takes no touches, and the lattice (one pad per mode; a finger pushes whatever pad it is over, for up to a second per pad; the note rings while the finger stays and is damped softly when it leaves, like a piano key; glow follows |w|)
- Takes, also in `src/main.ts` — a take is the list of what the fingers did, with times. R starts and stops a recording and saves it as a JSON file, P plays the last take into the same fluid (live fingers can play along), and a take file dropped on the page is loaded. H shows the list of keys. On the solo and display pages only
- `src/layout/fan.ts` — the fan, an optional second arrangement of the same pads: distance from the corner is pitch, one octave per equal step. F switches layouts; `?fan` starts in it. A trial as of 2026-11-12; Aaron likes the direction but has not played it at length
- `src/link.ts` and `vite.config.ts` — a controller on another device. `?display` is the projected page (plate only; click once for sound), `?controller` is the page in the hands (pads, and a small live copy of the plate). `npm run dev` prints both addresses for the current network. Touches travel over the dev server's own channel, so it works under `npm run dev` only. The controller has no fluid of its own: the display applies each touch to `w` as if it were local and sends `w` back, and the controller only draws that copy
- `tools/` — signal measurement harness; renders go to `tools/renders/` (git-ignored)

## Things that are true and were expensive to learn

- **Frequency mapping is `√λ`.** Because `λ(np,nq) = n²·λ(p,q)`, every family of modes is
  an exact harmonic series. Other mappings destroy that.
- **`w` has no audio-rate motion.** The reduced equation is first order, so λ is a decay
  rate, not a frequency. Measured oscillation in `w` is 0.02–0.2 Hz. The fluid gives
  envelopes and spectra; pitch is assigned by the mapping.
- **Viscosity is lopsided; drag is even.** Viscous decay is `ν·λ`, so with viscosity alone
  the lowest mode lasted about 80 wall seconds and the highest about one. `drag` damps
  every mode at the same rate and is what lets a note end: at 40, a low note falls 20 dB
  in about 5 s and the highest in about 2 s.
- **One mode is a steady note; two or more flow.** A lone eigenmode (or a mirror pair)
  never spreads. Different modes exchange energy at a rate set by how hard they were
  played: at a press of 100 a two-note chord wakes about 5 modes, at 300 about 14.
- **The basis is orthogonal, not orthonormal.** Energy is `Σ w²/λ`; `Σ w²` is enstrophy.
- **Eigenvalues are not sorted.** `buildIjPairs` orders by `max(k1,k2)`; never take
  `eigenvalues[0]` as the minimum.
- **A suspended AudioContext is silent with no other symptom.** Always report its state
  and `currentTime` with any measurement.

## Decisions already made

- **The pads are played; the plate is watched.** On 2026-11-13 Aaron cut the stir and the
  twist: they felt disconnected from what a player expects, and the pads are what people
  want to touch. The plate takes no touches on any page (a click still switches the sound
  on). `FluidSim.push` and `FluidSim.twist` stay in the solver, tested and unused. If a
  plate gesture comes back: a uniform push does nothing in a closed box (pressure cancels
  it), and a full-strength point kick per pointer move excites every mode at once.
- **A pad is a piano key.** A finger arriving strikes the mode, it rings while the finger
  stays, and a soft damper (`LIFT_TC`) falls on it when the finger leaves, unless another
  finger is on the same pad. Tapping a lit pad no longer mutes it; mute-all remains.
  Played and kept by Aaron on 2026-11-13.
- **A slide tops up; it does not stack.** A finger sliding onto a pad raises that mode to one
  press and no further (`w += clamp(press − w, 0, press)`), then pushes at the hold rate
  while it stays. Adding a full press per entry let a finger trembling on the border between
  two pads pump both without limit. Since 2026-11-13 a landing finger follows the same rule,
  so quick repeated taps restrike a note without stacking.
- **A fast slide sounds every pad it crossed.** The straight line between two move events is
  checked every 6 px, on the page that has the pads. The cost: clipping the edge of a small
  rim pad strikes it in full.
- **The controller refuses the default action of every touch.** Safari on the iPad read a
  quick double tap as a zoom despite `touch-action: none`. A `touchstart` listener that
  calls `preventDefault` stopped it (confirmed on Aaron's iPad); pointer events still arrive.
- **Tracers use midpoint integration.** With single Euler steps, particles circling a strong
  whirlpool drift outward and pile up at the walls within seconds.
- **No figures inside the pads.** Tried; 64 small grids inside a grid was confusing.
- **Tracers run 6x faster than the fluid** (`tracerSpeed`). Dye and particles are passive and
  do not affect `w` or the sound; at true speed a note barely turns before it fades.
- **The picture is drawn on the graphics card, at any size.** Each mode's flow is an exact
  formula, so the picture has no native resolution. The flow has only 64 modes of detail,
  but dye and particle trails are stretched into filaments far finer than that, which is
  where the resolution shows. The solver's own grid is no longer drawn from.
- **No fallback without WebGL 2.** The installation controls its hardware.

## Where it stands (2026-11-13)

Playable: notes, held notes, chords, the gliss, mute-all, recorded takes, and the picture on
the graphics card. The fan, the iPad controller and the mute pad came on 2026-11-12. On
2026-11-13 Aaron played the piano-style pads and the takes and kept both, the plate's
stir and twist were cut, and the output was raised to about −14 LUFS.

The target is CURRENTS 2027, Installation category, due 2026-12-08. The lane, agreed
2026-11-13: an instrument that uses a phenomenon, not a phenomenon to watch. The working
list, with what is settled, parked and dropped, is `research/CHECKLIST.md`.

To run it in two halves: `npm run dev` prints both addresses. Open the `?display` one on the
projecting machine and click once for sound, and the `?controller` one on the iPad. The
plain address is still the whole piece on one page.

**Breath is built** (V switches); Aaron leans to the sines and is living with both for a
while. One sound experiment at a time; each ends with the loser deleted.

**Next: the picture.** Agreed 2026-11-13, in this order:
1. A subtraction pass: keys that turn the tint, the dye, the particles and the lines on and
   off one at a time, so Aaron can keep only the layers he misses. Toggles are temporary.
2. Sand, as a switchable experiment: a passive layer driven only by `w` that is jostled where
   the fluid turns and settles on the still lines, as on a real Chladni plate. A single note
   would draw its figure in sand; a chord would keep it moving.
3. Colour, only after 1. The orange/blue spin tint reads as a stock heat map.
Also unmeasured and needed before filming: frame rate at full projector size.

What Claude saw on 2026-11-13: a single note reads as a grid of rounded cards (each cell's
tint fades near its edges); chords are the strongest picture; the fade after release is
good. The lines are the exact zero set of the summed rotation, swelling slightly at
crossings from the first-order distance estimate.

**Open: performance or installation.** Discussed 2026-11-13, not decided. Performance suits
an instrument that rewards skill and drops the gallery hardening; the call allows entering
both categories with one video. A duet (two players, each alone only able to make a still
figure) fits either.

**Force is not sensed.** The iPad does not report finger pressure; a tap always adds one
press, and holding is the only way to play harder. Safari might report contact size; untested.

Parked, not started:
- A relay of its own for the controller link, which today rides on the dev server. Needed
  before an installation, not before.
- A pad controller over Web MIDI: superseded by the iPad unless Aaron says otherwise.
- Several takes as presets, started live. Recording to video.
- The piece demonstrating itself when idle (a take on a loop would do it).
- Wall text or a real Chladni plate beside it, to tell a visitor what they are seeing.

Known and left alone:
- **Loudness is relative.** It is measured against the loudest recent sound, so the first
  note after silence is always full scale and a soft note is as loud as a hard chord.
  Fixing this is the second sound experiment.
- **It is weak on laptop speakers.** 94% of the energy is below 500 Hz and half below 250 Hz,
  with no overtones above, so small speakers and the ear's low-frequency weakness cost
  about 7.5 dB (A-weighted, measured 2026-11-13). On a MacBook Air it sounds quiet at full
  volume. Judge it on headphones or real speakers. Moving `FREQ_BASE` up an octave would fix
  it on a laptop but change the register; Aaron chose not to, since it will be played
  through proper speakers.
- **High notes are short.** They feel viscosity on top of drag, so pitch and length are
  linked, as on a bell.
- **A take does not replay exactly.** The fluid steps once per drawn frame, so timing
  differences grow once modes exchange energy. Simple phrases repeat closely.
- **Frame rate at full projector size is unmeasured.** 60 fps was measured with the plate at
  882 pixels; the cap is 2048.
- **Rubbing between two pads plays them harder**, since each entry renews the second of hold.
  It is limited by the hold rate, so it cannot run away.
- **Claude has not listened to it.** Every audio claim is from measurement of the output.

Unused but kept in the solver, because they are tested and ported from the reference:
`injectImpulse`, `push`, `twist`, `setCoefficients`, `conserveEnstrophy`, and the dense `U`
and `C` getters.

## Data layout

- Velocity field: `Float64Array`, length `2·xRes·yRes`; u in the first half, v in the second.
- Grid domain is `[0,π]²`, `dx = π/(xRes−1)`, centred grid.
- All arrays are `Float64Array`.

## Background

- `research/CONTROL_IDEAS.md` — running notes on layouts, the stir and an iPad controller,
  with the pitch table for all 64 modes; ideas only, nothing decided
- `research/FLOOR.md` — what the 2017 dissertation did, chose not to do, and could not do
- `research/REGISTER.md`, `research/proposals/` and `research/SONIFICATION_IDEAS.md` — history of the previous instrument;
  useful for measurements and dead ends, not as a to-do list
- `reference/text/*.txt` — the dissertation and papers, page-marked
- C++ reference for the solver: `~/Documents/Code/app-development/UCSB/LaplacianEigenfunctions/projects/laplacianEigen2D/laplacianEigen2D.cpp`
