/**
 * The fan: the lattice with its rows and columns bent so that distance from
 * the (1,1) corner is pitch, with every octave the same width.
 *
 * Nothing here is new information. Frequency goes as √(k1²+k2²), which is
 * already the distance from the corner in the square lattice; the fan only
 * takes the logarithm of that distance and keeps the angle. Positions are
 * fractions of a square whose origin is the bottom-left corner.
 */

/** Radius of the lowest mode and of the highest (the fan overshoots the square). */
const INNER = 0.14;
const OUTER = 1.12;

/** Octaves above the lowest mode (1,1). */
export function octavesAbove(k1: number, k2: number): number {
  return Math.log2(Math.hypot(k1, k2) / Math.SQRT2);
}

/** Distance from the corner for a pitch `octaves` above the lowest, on a fan `side` modes wide. */
export function fanRadius(octaves: number, side: number): number {
  return INNER + (OUTER - INNER) * (octaves / octavesAbove(side, side));
}

/** Centre and diameter of the pad for mode (k1,k2). */
export function fanPosition(k1: number, k2: number, side: number): { x: number; y: number; size: number } {
  const radius = fanRadius(octavesAbove(k1, k2), side);
  const angle = Math.atan2(k2, k1);
  return {
    x: radius * Math.cos(angle),
    y: radius * Math.sin(angle),
    // Pads shrink outward as the ripples do; the cap keeps the lowest few sane.
    size: Math.min(0.12, 0.44 / Math.hypot(k1, k2)),
  };
}
