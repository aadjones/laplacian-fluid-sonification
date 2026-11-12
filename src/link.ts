/**
 * The link between a controller page (an iPad, say) and the display page (the
 * projected one). The controller holds no fluid: it sends what the fingers do,
 * and the display applies each message to its own fluid exactly as it would a
 * local touch. The display sends back the fluid's state, so the controller can
 * light its pads and draw the same figure.
 *
 * Messages ride on the dev server's own channel (see vite.config.ts), so this
 * works only under `npm run dev`. A built copy has no link and stays solo.
 */

/** What a finger did. Positions are in plate space [0,1]²; `t` is the sender's clock, ms. */
export type Input =
  | { type: 'pad-down'; finger: string; mode: number }
  | { type: 'pad-slide'; finger: string; mode: number }
  | { type: 'pad-up'; finger: string }
  | { type: 'stir-start'; finger: string; x: number; y: number; t: number }
  | { type: 'stir-move'; finger: string; x: number; y: number; t: number }
  | { type: 'stir-end'; finger: string }
  | { type: 'twist'; x: number; y: number; angle: number }
  | { type: 'mute-all' };

/**
 * What the display tells the controller so it can show the same fluid: every
 * mode's coefficient, and the notes that released dye since the last message
 * (mode index and the sign of its coefficient).
 */
export type State = { w: number[]; dye: [mode: number, spin: number][] };

const INPUT = 'lfs:input';
const STATE = 'lfs:state';

export function sendInput(input: Input): void {
  import.meta.hot?.send(INPUT, input);
}

export function onInput(handler: (input: Input) => void): void {
  import.meta.hot?.on(INPUT, handler);
}

export function sendState(state: State): void {
  import.meta.hot?.send(STATE, state);
}

export function onState(handler: (state: State) => void): void {
  import.meta.hot?.on(STATE, handler);
}
