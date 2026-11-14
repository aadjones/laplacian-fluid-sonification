/**
 * Breath: the plate's notes made of air instead of sine waves.
 *
 * One noise source is blown through 64 narrow resonances, one per mode, at the
 * same pitches as the sines. The fluid opens each resonance exactly as far as
 * it would turn up that mode's sine, so what plays, when and how loud is
 * unchanged; only the material is different. A narrow band of noise is a note
 * that never quite holds still, which is what a wind instrument sounds like.
 *
 * Each resonance is two band-pass filters in a row, which keeps the note
 * clearer than one filter would: a single band-pass lets a lot of hiss through
 * its wide skirts.
 */

/**
 * Width of each resonance, as pitch over bandwidth. Higher is a clearer, more
 * whistled note; lower is more air. At 15 the lowest note is about 7 Hz wide
 * and flutters slowly, and the highest about 60 Hz wide and rough.
 */
export const BREATH_Q = 15;
/** Length of the looped noise, long enough that its repeat is not heard. */
const NOISE_SECONDS = 10;
/** Variance of uniform noise in [-1, 1]. */
const NOISE_VARIANCE = 1 / 3;
/** A sine of amplitude a has variance a²/2; each mode is matched to that. */
const SINE_VARIANCE = 1 / 2;

/** One gain per mode: set it as you would the sine's, times `match[k]`. */
export class Breath {
  readonly gains: GainNode[];
  /**
   * Per-mode level that makes a resonance at gain a as loud (in RMS) as a sine
   * of amplitude a. Narrow bands pass little of the noise, and the low ones
   * pass least, so the low notes need more.
   */
  readonly match: Float64Array;

  constructor(ctx: BaseAudioContext, frequencies: number[], out: AudioNode) {
    const sr = ctx.sampleRate;
    const nyquist = sr / 2;
    const noise = ctx.createBuffer(1, Math.round(NOISE_SECONDS * sr), sr);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const source = ctx.createBufferSource();
    source.buffer = noise;
    source.loop = true;

    this.match = new Float64Array(frequencies.length);
    this.gains = frequencies.map((f, k) => {
      const first = ctx.createBiquadFilter();
      const second = ctx.createBiquadFilter();
      for (const filter of [first, second]) {
        filter.type = 'bandpass';
        filter.frequency.value = f;
        filter.Q.value = BREATH_Q;
      }
      this.match[k] = Math.sqrt(SINE_VARIANCE / passedVariance(first, f, nyquist));

      const gain = ctx.createGain();
      gain.gain.value = 0;
      source.connect(first);
      first.connect(second);
      second.connect(gain);
      gain.connect(out);
      return gain;
    });
    source.start();
  }
}

/**
 * How much of the noise's variance gets through two copies of `filter` in a
 * row. White noise spreads its variance evenly from 0 to Nyquist, so the
 * output is the variance times the mean of |H|⁴ over that range. Nearly all
 * of it lies within an octave of the centre, which is all that is summed.
 */
function passedVariance(filter: BiquadFilterNode, f: number, nyquist: number): number {
  const n = 4000;
  const lo = f / 2;
  const hi = Math.min(2 * f, nyquist);
  const freqs = new Float32Array(n);
  for (let i = 0; i < n; i++) freqs[i] = lo + ((hi - lo) * i) / (n - 1);
  const mag = new Float32Array(n);
  filter.getFrequencyResponse(freqs, mag, new Float32Array(n));
  let sum = 0;
  for (let i = 0; i < n; i++) sum += mag[i] ** 4;
  const df = (hi - lo) / (n - 1);
  return (NOISE_VARIANCE / nyquist) * sum * df;
}
