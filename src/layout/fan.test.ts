import { describe, expect, it } from 'vitest';
import { fanPosition, fanRadius, octavesAbove } from './fan';

const SIDE = 8;
const dist = (k1: number, k2: number): number => {
  const p = fanPosition(k1, k2, SIDE);
  return Math.hypot(p.x, p.y);
};

describe('fan layout', () => {
  it('puts modes of equal pitch at equal distance from the corner', () => {
    expect(dist(1, 7)).toBeCloseTo(dist(5, 5), 10);
    expect(dist(1, 8)).toBeCloseTo(dist(4, 7), 10);
    expect(dist(3, 6)).toBeCloseTo(dist(6, 3), 10);
  });

  it('gives every octave the same width', () => {
    const first = dist(2, 2) - dist(1, 1);
    expect(first).toBeGreaterThan(0);
    expect(dist(4, 4) - dist(2, 2)).toBeCloseTo(first, 10);
    expect(dist(8, 8) - dist(4, 4)).toBeCloseTo(first, 10);
    expect(fanRadius(octavesAbove(4, 4), SIDE)).toBeCloseTo(dist(4, 4), 10);
  });

  it('mirrors twin modes across the diagonal', () => {
    const a = fanPosition(2, 7, SIDE);
    const b = fanPosition(7, 2, SIDE);
    expect(a.x).toBeCloseTo(b.y, 10);
    expect(a.y).toBeCloseTo(b.x, 10);
  });

  it('keeps every pad inside the square', () => {
    for (let k1 = 1; k1 <= SIDE; k1++) {
      for (let k2 = 1; k2 <= SIDE; k2++) {
        const p = fanPosition(k1, k2, SIDE);
        expect(p.x - p.size / 2).toBeGreaterThanOrEqual(0);
        expect(p.y - p.size / 2).toBeGreaterThanOrEqual(0);
        expect(p.x + p.size / 2).toBeLessThanOrEqual(1);
        expect(p.y + p.size / 2).toBeLessThanOrEqual(1);
      }
    }
  });
});
