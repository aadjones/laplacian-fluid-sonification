/**
 * The link between a controller page (an iPad, say) and the display page (the
 * projected one). The controller holds no fluid: it sends what the fingers do,
 * and the display applies each message to its own fluid exactly as it would a
 * local touch. The display sends back how bright each pad should be.
 *
 * Messages ride on the dev server's own channel (see vite.config.ts), so this
 * works only under `npm run dev`. A built copy has no link and stays solo.
 */

/** What a finger did. Positions are in plate space [0,1]²; `t` is the sender's clock, ms. */
export type Input =
  | { type: 'pad-down'; finger: string; mode: number }
  | { type: 'pad-up'; finger: string }
  | { type: 'stir-start'; finger: string; x: number; y: number; t: number }
  | { type: 'stir-move'; finger: string; x: number; y: number; t: number }
  | { type: 'stir-end'; finger: string }
  | { type: 'mute-all' };

const INPUT = 'lfs:input';
const LEVELS = 'lfs:levels';

export function sendInput(input: Input): void {
  import.meta.hot?.send(INPUT, input);
}

export function onInput(handler: (input: Input) => void): void {
  import.meta.hot?.on(INPUT, handler);
}

/** Pad brightness, one value in [0,1] per mode. */
export function sendLevels(levels: number[]): void {
  import.meta.hot?.send(LEVELS, levels);
}

export function onLevels(handler: (levels: number[]) => void): void {
  import.meta.hot?.on(LEVELS, handler);
}
