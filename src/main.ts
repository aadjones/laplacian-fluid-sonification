import './style.css';
import { FluidSim } from './sim/fluid';
import { GpuRenderer } from './viz/gpuRenderer';
import { Sonifier, VOICES, type Voice } from './audio/sonifier';
import { fanPosition, fanRadius, octavesAbove } from './layout/fan';
import { onInput, onState, sendInput, sendState, type Input, type State } from './link';

/**
 * A Chladni plate made of fluid.
 *
 * The fluid's state `w` (one coefficient per eigenmode) is the only state.
 * The picture is drawn from it and the sound is read from it. The lattice of
 * pads is the only input: each pad puts one mode into the fluid or takes it out.
 */
const config = {
  rank: 64,
  /**
   * The solver's own velocity grid. Nothing is drawn from it any more (the
   * renderer evaluates the modes per pixel), so it is kept as small as it goes.
   */
  grid: 32,
  stepsPerFrame: 2,
  dt: 0.0001,
  viscosity: 0.5,
  /**
   * Even damping on every mode; this is what lets a note end. At 40 a low note
   * falls 20 dB in about 4.7 s and the highest in about 1.9 s. Viscosity alone
   * left the lowest mode ringing for over a minute.
   */
  drag: 40,
  /**
   * How much faster the dye and particles travel than the fluid itself. They
   * are passive tracers and change nothing in `w` or the sound. At true speed
   * one note turns its cells by about an eighth of a turn before it fades,
   * which reads as a diagram, not a liquid.
   */
  tracerSpeed: 6,
  /**
   * How much one press of a lattice cell adds to its mode. Soft on purpose:
   * at 100 a two-note chord keeps about 90% of its motion in the two notes and
   * wakes a few neighbours.
   */
  press: 100,
  /**
   * Playing harder: while a pad is held it keeps pushing its mode, this much
   * per second for at most `holdSeconds`. A tap is the soft note above; a full
   * hold reaches about three times that, where a chord breaks into a wash.
   * A pad controller's strike velocity will feed the same quantity.
   */
  holdRate: 250,
  holdSeconds: 1,
};

/**
 * Which part this page plays. Alone it is the whole piece. With `?display` it
 * is the projected half: the plate fills the screen and it obeys a controller.
 * With `?controller` it is the half in the hands: pads, and a small copy of the
 * plate to watch, with no fluid or sound of its own. Its picture is the
 * display's fluid. See link.ts. The plate takes no touches on any page: the
 * pads are played, the plate is watched.
 */
const params = new URLSearchParams(location.search);
const role: 'solo' | 'display' | 'controller' =
  params.has('controller') ? 'controller' : params.has('display') ? 'display' : 'solo';
document.body.classList.add(`is-${role}`);

/** A mode holding more than this share of a press counts as sounding. */
const SOUNDING = 0.3;
/** Seconds for a muted mode to fall to 1/e, and how long the damper stays on it. */
const MUTE_TC = 0.08;
const MUTE_HOLD = 0.5;
/**
 * The same two numbers for the soft damper that falls on a mode when the
 * finger leaves its pad, as a piano's does when the key comes up. Left alone a
 * low note falls to 1/e in about 2 s; with this, in about 0.6 s.
 */
const LIFT_TC = 0.8;
const LIFT_HOLD = 2;

const sim = new FluidSim({
  rank: config.rank, xRes: config.grid, yRes: config.grid, dt: config.dt, viscosity: config.viscosity,
  drag: config.drag,
});
const sonifier = new Sonifier();

// [page] > [stage] > [plate] (the fluid) + [lattice] (the modes)
const stage = document.createElement('div');
stage.id = 'stage';

const plate = document.createElement('div');
plate.id = 'plate';
const canvas = document.createElement('canvas');
canvas.id = 'fluid';
plate.appendChild(canvas);
stage.appendChild(plate);

/**
 * The lattice: one cell per eigenmode, laid out by (k1, k2) with (1,1) at the
 * bottom left. It is a keyboard and a spectrum display at once. Pressing a cell
 * puts that mode into the fluid; every cell glows with how much of its mode the
 * fluid holds, whoever put it there.
 *
 * A single mode is a steady solution of the fluid equations, so one cell alone
 * is a pure note with a fixed shape. Two or more different modes exchange
 * energy, and the pattern starts to flow.
 */
const lattice = document.createElement('div');
lattice.id = 'lattice';
const side = Math.max(...sim.pairs.map((p) => Math.max(p.k1, p.k2)));
lattice.style.setProperty('--side', String(side));
/** Cell element for each mode index, or undefined where the rank has no mode. */
const cells: (HTMLElement | undefined)[] = [];
for (let k2 = side; k2 >= 1; k2--) {
  for (let k1 = 1; k1 <= side; k1++) {
    const cell = document.createElement('div');
    cell.className = 'lattice-cell';
    const k = sim.pairs.findIndex((p) => p.k1 === k1 && p.k2 === k2);
    if (k >= 0) {
      cell.dataset.mode = `${k1},${k2}`;
      cell.dataset.index = String(k);
      cells[k] = cell;
      const fan = fanPosition(k1, k2, side);
      cell.style.setProperty('--fan-x', fan.x.toFixed(4));
      cell.style.setProperty('--fan-y', fan.y.toFixed(4));
      cell.style.setProperty('--fan-size', fan.size.toFixed(4));
    } else {
      cell.classList.add('is-empty');
    }
    lattice.appendChild(cell);
  }
}
stage.appendChild(lattice);

/**
 * The fan is the same lattice bent so that distance from the corner is pitch
 * (see layout/fan.ts). The frets are one arc per semitone, drawn only in the
 * fan: a pad on a fret is in tune with the piano, a pad between frets is not.
 * F switches between the two layouts; `?fan` in the address starts in the fan.
 * A controller starts in the fan unless the address says `?grid`.
 */
const NOTE_BASE = 2; // the lowest mode is A2 (110 Hz)
let frets = '';
const octaves = Math.round(octavesAbove(side, side));
for (let n = 0; n <= octaves * 12; n++) {
  const r = fanRadius(n / 12, side) * 1000;
  const octave = n % 12 === 0;
  frets += `<path class="${octave ? 'fret is-octave' : 'fret'}" d="M 0 ${1000 - r} A ${r} ${r} 0 0 1 ${r} 1000"/>`;
  if (!octave) continue;
  // Label where the arc leaves the square: the bottom edge, or the right one.
  const x = Math.min(r, 1000);
  const y = r <= 1000 ? 1000 : 1000 - Math.sqrt(r * r - 1e6);
  frets += `<text class="fret-label" x="${x - 8}" y="${y - 10}" text-anchor="end">A${NOTE_BASE + n / 12}</text>`;
}
lattice.insertAdjacentHTML(
  'afterbegin',
  `<svg id="frets" viewBox="0 0 1000 1000" aria-hidden="true">${frets}</svg>`,
);
if (params.has('fan') || (role === 'controller' && !params.has('grid'))) {
  lattice.classList.add('is-fan');
}
document.addEventListener('keydown', (e) => {
  if (e.key.toLowerCase() === 'f') lattice.classList.toggle('is-fan');
});

document.querySelector<HTMLDivElement>('#app')!.appendChild(stage);
/**
 * The display cannot do without its picture. A controller can: if its device
 * cannot draw the plate, the patch stays blank and says why.
 */
let renderer: GpuRenderer | null = null;
try {
  renderer = new GpuRenderer(canvas, side);
} catch (error) {
  if (role !== 'controller') throw error;
  const note = document.createElement('div');
  note.id = 'plate-note';
  note.textContent = `No picture here: ${error instanceof Error ? error.message : String(error)}`;
  plate.appendChild(note);
}

/** Mode index for each lattice position, or -1 where the rank has no mode. */
const modeAt: number[][] = [];
for (let k1 = 1; k1 <= side; k1++) {
  modeAt[k1] = [];
  for (let k2 = 1; k2 <= side; k2++) {
    modeAt[k1][k2] = sim.pairs.findIndex((p) => p.k1 === k1 && p.k2 === k2);
  }
}
const weightAt = (k1: number, k2: number): number => {
  const k = modeAt[k1][k2];
  return k >= 0 ? sim.w[k] : 0;
};

function startAudio(): void {
  if (sonifier.started) return;
  const eigenvalues: number[] = [];
  for (let k = 0; k < config.rank; k++) eigenvalues.push(sim.eigenvalue(k));
  sonifier.init(eigenvalues);
}

/**
 * Modes with a damper on them: how fast each takes its mode out of the fluid
 * (seconds to 1/e) and the seconds it has left. A mute is a hard damper, held
 * briefly so the neighbours cannot refill the mode the instant it is released.
 * A lifted finger leaves a soft one.
 */
const dampers = new Map<number, { tc: number; left: number }>();

/** Fingers on pads: the mode each is over and how long it has pushed it. */
const held = new Map<string, { mode: number; seconds: number }>();

/** A finger has left its pad. Unless another finger is on that pad, the note is damped softly. */
function liftFinger(finger: string): void {
  const h = held.get(finger);
  if (!h) return;
  held.delete(finger);
  for (const other of held.values()) if (other.mode === h.mode) return;
  // A mute already on the mode is the stronger damper; leave it.
  if (!dampers.has(h.mode)) dampers.set(h.mode, { tc: LIFT_TC, left: LIFT_HOLD });
}

/**
 * Everything a finger can do to the fluid, whether the finger is on this page
 * or on a controller. A pad works like a piano key: a finger arriving sounds
 * its mode, the mode rings while the finger stays, and it is damped softly
 * when the finger leaves.
 */
function apply(input: Input): void {
  switch (input.type) {
    case 'pad-down':
    case 'pad-slide': {
      // A finger has landed on this pad or slid onto it. Either way it strikes:
      // the mode is topped up to one press and does not stack, so neither a
      // finger trembling on the border between two pads nor a run of quick
      // taps can pump it.
      const k = input.mode;
      if (!(k >= 0 && k < config.rank)) return;
      liftFinger(input.finger); // off the pad it slid from, if any
      dampers.delete(k);
      const wasQuiet = Math.abs(sim.w[k]) <= SOUNDING * config.press;
      sim.w[k] += Math.min(config.press, Math.max(0, config.press - sim.w[k]));
      if (wasQuiet) releaseDye(k);
      held.set(input.finger, { mode: k, seconds: 0 });
      return;
    }
    case 'pad-up':
      liftFinger(input.finger);
      return;
    case 'mute-all':
      // A damper on every mode.
      for (let k = 0; k < config.rank; k++) dampers.set(k, { tc: MUTE_TC, left: MUTE_HOLD });
      return;
  }
}

/**
 * A take: everything the fingers did, with the time of each, in ms from the
 * start. The fluid is the only state, so this is the whole performance. Played
 * back, it goes into the same fluid as live fingers do, and both can play at
 * once. R starts and stops a recording (stopping saves it as a file), P plays
 * the last take or stops it, and a take file dropped on the page is loaded.
 */
type Take = { t: number; input: Input }[];
let take: Take = [];
let recording: { since: number; events: Take } | null = null;
let playing: { since: number; next: number } | null = null;

const takeNote = document.createElement('div');
takeNote.id = 'take-note';
document.body.appendChild(takeNote);

/** Live fingers come through here: written down if a recording is running, then applied. */
function perform(input: Input): void {
  if (recording) recording.events.push({ t: performance.now() - recording.since, input });
  apply(input);
}

function saveTake(): void {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(
    new Blob([JSON.stringify({ version: 1, events: take })], { type: 'application/json' }),
  );
  link.download = `take-${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.json`;
  link.click();
  URL.revokeObjectURL(link.href);
}

function stopPlaying(): void {
  if (!playing) return;
  playing = null;
  // Lift whatever the take still had down, so no note is left hanging.
  for (const id of [...held.keys()]) if (id.startsWith('take:')) liftFinger(id);
  takeNote.textContent = recording ? 'Recording' : '';
}

/** Feed the fluid every event of the take that has come due. */
function playTake(now: number): void {
  if (!playing) return;
  const t = now - playing.since;
  while (playing.next < take.length && take[playing.next].t <= t) {
    const { input } = take[playing.next++];
    // The take's fingers are named apart from live ones, so both can hold pads.
    apply('finger' in input ? { ...input, finger: `take:${input.finger}` } : input);
  }
  if (playing.next >= take.length) stopPlaying();
}

if (role !== 'controller') {
  // What the notes are made of: V switches, `?voice=breath` starts in breath.
  // The choice shows for a moment in the top right, then the corner is clear.
  const voiceNote = document.createElement('div');
  voiceNote.id = 'voice-note';
  document.body.appendChild(voiceNote);
  let voiceNoteTimer = 0;
  const startVoice = params.get('voice');
  if (VOICES.includes(startVoice as Voice)) sonifier.voice = startVoice as Voice;
  const nextVoice = (): void => {
    sonifier.voice = VOICES[(VOICES.indexOf(sonifier.voice) + 1) % VOICES.length];
    voiceNote.textContent = `Sound: ${sonifier.voice}`;
    clearTimeout(voiceNoteTimer);
    voiceNoteTimer = window.setTimeout(() => { voiceNote.textContent = ''; }, 2000);
  };

  // The list of keys, hidden until H is pressed. [page] > [help] > [help-row]
  const help = document.createElement('div');
  help.id = 'help';
  help.hidden = true;
  const keys: [string, string][] = [
    ['V', 'Switch the sound between sines and breath.'],
    ['R', 'Start recording. Press again to stop and save.'],
    ['P', 'Play the last recording. Press again to stop.'],
    ['Drop', 'Drag a saved recording onto the page to load it.'],
    ['Esc', 'Silence everything.'],
    ...(role === 'solo' ? [['F', 'Switch the pad layout.'] as [string, string]] : []),
    ['H', 'Show or hide this list.'],
  ];
  for (const [key, does] of keys) {
    const row = document.createElement('div');
    row.className = 'help-row';
    const name = document.createElement('span');
    name.className = 'help-key';
    name.textContent = key;
    row.append(name, does);
    help.appendChild(row);
  }
  document.body.appendChild(help);

  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
    const key = e.key.toLowerCase();
    if (key === 'h' || key === '?') {
      help.hidden = !help.hidden;
    } else if (key === 'v') {
      nextVoice();
    } else if (key === 'r') {
      if (!recording) {
        recording = { since: performance.now(), events: [] };
        takeNote.textContent = 'Recording';
      } else {
        const { events } = recording;
        recording = null;
        takeNote.textContent = playing ? 'Playing' : '';
        if (events.length === 0) return;
        take = events;
        // A take that was playing is a different one now; start it again with P.
        stopPlaying();
        saveTake();
      }
    } else if (key === 'p') {
      if (playing) {
        stopPlaying();
      } else if (take.length > 0) {
        startAudio();
        playing = { since: performance.now(), next: 0 };
        takeNote.textContent = 'Playing';
      }
    }
  });

  document.addEventListener('dragover', (e) => e.preventDefault());
  document.addEventListener('drop', (e) => {
    e.preventDefault();
    const file = e.dataTransfer?.files[0];
    if (!file) return;
    void file.text().then((text) => {
      try {
        const events: unknown = JSON.parse(text).events;
        if (!Array.isArray(events)) throw new Error('no events');
        stopPlaying();
        take = events as Take;
        takeNote.textContent = 'Take loaded. Press P to play.';
      } catch {
        takeNote.textContent = 'That file is not a take.';
      }
    });
  });
}

/** A controller passes its fingers on; any other page applies them to its own fluid. */
const act = role === 'controller' ? sendInput : perform;
if (role === 'display') onInput(perform);

/**
 * Safari on the iPad sometimes reads two quick taps as a request to zoom,
 * whatever the stylesheet says. Refusing the touch's default action stops
 * that; the pointer events the pads and plate listen to still arrive.
 */
if (role === 'controller') {
  document.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
}

/** Names this page's fingers apart from those of any other page. */
const here = Math.random().toString(36).slice(2, 8);
const finger = (pointerId: number): string => `${here}:${pointerId}`;
const fingerOf = (e: PointerEvent): string => finger(e.pointerId);

/**
 * Sound can only be switched on by a touch on the page that makes it, so a
 * controller cannot do it for the display. The display asks for one click.
 */
if (role === 'display') {
  const hint = document.createElement('div');
  hint.id = 'sound-hint';
  hint.textContent = 'Click once to turn on the sound';
  document.body.appendChild(hint);
  const wake = (): void => {
    startAudio();
    hint.remove();
    document.removeEventListener('pointerdown', wake);
    document.removeEventListener('keydown', wake);
  };
  document.addEventListener('pointerdown', wake);
  document.addEventListener('keydown', wake);
}

// Each finger is its own pointer, so several pads can be pressed at once.
/** Mode index of the pad at a point on the page, or -1 where there is none. */
function padAt(x: number, y: number): number {
  const index = (document.elementFromPoint(x, y) as HTMLElement | null)?.dataset?.index;
  return index === undefined ? -1 : Number(index);
}

/**
 * Fingers down on the lattice: where each was last seen and the pad it is
 * over (-1 between pads). This is where the fingers are, not what sounds.
 */
const sliding = new Map<number, { x: number; y: number; mode: number }>();
/** Pixels between the points checked along a slide: well under the smallest pad. */
const SLIDE_STEP = 6;

lattice.addEventListener('pointerdown', (e) => {
  if (e.target === muteAll) return;
  if (role !== 'controller') startAudio();
  const mode = padAt(e.clientX, e.clientY);
  sliding.set(e.pointerId, { x: e.clientX, y: e.clientY, mode });
  if (mode >= 0) act({ type: 'pad-down', finger: fingerOf(e), mode });
  // Keep hearing about this finger even if it slides off the pad. Throws for
  // a pointer the browser is not tracking, which only a synthetic event is.
  try { lattice.setPointerCapture(e.pointerId); } catch { /* not a live pointer */ }
});

/**
 * The gliss. A finger pushes whatever pad it is over. The straight line since
 * the last event is checked every few pixels, so a fast finger sounds every
 * pad it crossed, in order, however few events the browser sent.
 */
lattice.addEventListener('pointermove', (e) => {
  const s = sliding.get(e.pointerId);
  if (!s) return;
  const dx = e.clientX - s.x;
  const dy = e.clientY - s.y;
  const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) / SLIDE_STEP));
  for (let i = 1; i <= steps; i++) {
    const mode = padAt(s.x + (dx * i) / steps, s.y + (dy * i) / steps);
    if (mode === s.mode) continue;
    s.mode = mode;
    act(mode >= 0
      ? { type: 'pad-slide', finger: fingerOf(e), mode }
      : { type: 'pad-up', finger: fingerOf(e) });
  }
  s.x = e.clientX;
  s.y = e.clientY;
});

const letGo = (e: PointerEvent): void => {
  if (!sliding.delete(e.pointerId)) return;
  act({ type: 'pad-up', finger: fingerOf(e) });
};
lattice.addEventListener('pointerup', letGo);
lattice.addEventListener('pointercancel', letGo);

/** Held pads keep pushing their modes, for the first `holdSeconds` of the hold. */
function applyHolds(seconds: number): void {
  for (const h of held.values()) {
    const push = Math.min(seconds, config.holdSeconds - h.seconds);
    if (push <= 0) continue;
    sim.w[h.mode] += config.holdRate * push;
    h.seconds += push;
  }
}

// A click on the plate still switches the sound on, since it is the first
// thing a hand may reach for. It does nothing to the fluid.
if (role !== 'controller') canvas.addEventListener('pointerdown', startAudio);

/** Dye released since the display last told the controller. */
let dyeToTell: State['dye'] = [];

/** A note releases dye into its own figure. See GpuRenderer.injectDye. */
function releaseDye(k: number): void {
  const { k1, k2 } = sim.pairs[k];
  const spin = Math.sign(sim.w[k]) || 1;
  renderer?.injectDye(k1, k2, spin);
  if (role === 'display') dyeToTell.push([k, spin]);
}

// Mute everything: Escape, or the pad in the fan's empty corner. A touch
// screen has no Escape, and the grid has no empty corner to put a pad in.
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') act({ type: 'mute-all' });
});
const muteAll = document.createElement('div');
muteAll.id = 'mute-all';
muteAll.textContent = 'mute';
muteAll.addEventListener('pointerdown', () => {
  act({ type: 'mute-all' });
  // Lights at once and fades when the finger lifts, so even a quick tap shows.
  muteAll.classList.add('is-pressed');
});
for (const type of ['pointerup', 'pointercancel', 'pointerleave'] as const) {
  muteAll.addEventListener(type, () => muteAll.classList.remove('is-pressed'));
}
lattice.appendChild(muteAll);

function applyDampers(seconds: number): void {
  for (const [k, d] of dampers) {
    sim.w[k] *= Math.exp(-seconds / d.tc);
    if (d.left <= seconds) dampers.delete(k);
    else d.left -= seconds;
  }
}

/** How bright each pad is, from the fluid. */
function padLevels(): number[] {
  const levels: number[] = [];
  for (let k = 0; k < config.rank; k++) {
    // Against one press, not against the loudest mode, so a bright cell always
    // means the same thing. Square root keeps a quiet mode visible.
    const level = Math.min(1, Math.abs(sim.w[k]) / config.press);
    levels.push(Math.round(Math.sqrt(level) * 1000) / 1000);
  }
  return levels;
}

function drawLattice(levels: number[]): void {
  for (let k = 0; k < levels.length; k++) {
    cells[k]?.style.setProperty('--glow', String(levels[k]));
  }
}

// --- Loop ---

let lastFrame = performance.now();
let frames = 0;
/** The display tells the controller the fluid's state on every this-many frames. */
const STATE_EVERY = 3;
const tracerStep = config.dt * config.stepsPerFrame * config.tracerSpeed;

function frame(): void {
  const now = performance.now();
  const seconds = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;

  playTake(now);
  applyDampers(seconds);
  applyHolds(seconds);
  for (let i = 0; i < config.stepsPerFrame; i++) sim.step();

  // Sound before picture: the audio path should not wait on rendering.
  sonifier.update(sim.w);

  renderer?.render(weightAt, tracerStep, config.press);
  if (role === 'solo') {
    drawLattice(padLevels());
  } else if (frames++ % STATE_EVERY === 0) {
    sendState({ w: Array.from(sim.w, (x) => Math.round(x * 100) / 100), dye: dyeToTell });
    dyeToTell = [];
  }

  requestAnimationFrame(frame);
}

/**
 * A controller never steps its fluid. Its `sim.w` is only a copy of the
 * display's, eased toward each new message so the picture does not stutter at
 * the rate the messages arrive. Its streaks and dye are its own tracers in
 * that same flow, so they resemble the display's without matching it.
 */
let heard: number[] | null = null;
const EASE = 0.35;

function controllerFrame(): void {
  if (heard) {
    const rank = Math.min(config.rank, heard.length);
    for (let k = 0; k < rank; k++) sim.w[k] += (heard[k] - sim.w[k]) * EASE;
  }
  renderer?.render(weightAt, tracerStep, config.press);
  drawLattice(padLevels());
  requestAnimationFrame(controllerFrame);
}

if (role === 'controller') {
  onState((state) => {
    heard = state.w;
    for (const [k, spin] of state.dye) {
      const pair = sim.pairs[k];
      if (pair) renderer?.injectDye(pair.k1, pair.k2, spin);
    }
  });
  requestAnimationFrame(controllerFrame);
} else {
  requestAnimationFrame(frame);
}

// Measurement hook, dev server only: tools/measure.mjs reads w through this.
if (import.meta.env.DEV) {
  (window as unknown as { __lfs: unknown }).__lfs = { sim, config };
}
