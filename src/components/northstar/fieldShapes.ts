/**
 * The shapes the North Star light can take. Each returns brightness 0–1 at a point: x and y run 0–1
 * across the field, `aspect` is its height over its width (so circles stay round), t is seconds and
 * `pull` (0–1) is how close the pointer is. SignalField turns the result into coloured dots.
 *
 * Text sits to the left of the field, so every shape keeps its light to the right.
 */
export type FieldShape = 'folds' | 'signal' | 'tracks' | 'gather' | 'strands' | 'repeat' | 'orbit';

type Light = (x: number, y: number, t: number, pull: number, aspect: number) => number;

const { sin, cos, exp, pow, hypot, atan2, min, max, floor, sqrt } = Math;

const smooth = (a: number, b: number, v: number) => {
  const s = max(0, min(1, (v - a) / (b - a)));
  return s * s * (3 - 2 * s);
};

/** The North Star page: folded bands of light, brightest top right. */
const folds: Light = (x, y, t, pull) => {
  const falloff = smooth(0.3, 0.92, x + (0.5 - y) * 0.42) * (1 - smooth(0.42, 0.86, y));
  if (falloff <= 0) return 0;
  const bend = 0.16 * sin(y * 3.1 + 0.6 + 0.5 * sin(t * 0.31)) + 0.06 * sin(y * 8.3 + x * 2.2 + t * 0.5);
  const u = x + bend + pull * 0.045;
  const bands =
    pow(0.5 + 0.5 * sin(u * 13.5 + sin(y * 2.4) * 1.3 + 0.8 * sin(t * 0.23)), 2.6) * 0.75 +
    pow(0.5 + 0.5 * sin(u * 29 - y * 2.1 + t * 0.35), 5) * 0.4;
  return min(1, (bands + pull * 0.4) * falloff * 1.15);
};

/** Opportunities: an open call, going out in rings. */
const signal: Light = (x, y, t, pull, aspect) => {
  const dx = x - 0.86;
  const dy = (y - 0.38) * aspect;
  const d = hypot(dx, dy);
  const falloff = 1 - smooth(0.08, 0.66, d);
  if (falloff <= 0) return 0;
  const ripple = d * 36 + 0.9 * smooth(0.1, 0.4, d) * sin(atan2(dy, dx) * 3 + t * 0.2) - t * 0.9 - pull * 1.6;
  return min(1, pow(0.5 + 0.5 * sin(ripple), 2.4) * falloff * 1.05 + exp(-d * d * 260) + pull * 0.25 * falloff);
};

/** Projects: parallel tracks, each one as far along as it has got. */
const TRACKS = [0.44, 0.72, 0.32, 0.58, 0.66, 0.38, 0.76, 0.28, 0.54];
const tracks: Light = (x, y, t, pull) => {
  const place = (y / 0.84) * TRACKS.length;
  const n = floor(place);
  if (n < 0 || n >= TRACKS.length) return 0;
  const across = 1 - pow(((place - n - 0.42) / 0.36) ** 2, 1.5);
  if (across <= 0) return 0;
  // the head of the track; everything behind it, to the right, is the way it came
  const head = 1 - TRACKS[n] * 0.86 - 0.028 * sin(t * 0.32 + n * 1.9) - pull * 0.05;
  const behind = x - head;
  if (behind < -0.012) return 0;
  const glow = exp(-behind * 11) * 1.15 + 0.2 + 0.16 * pow(0.5 + 0.5 * sin(behind * 26 + t * 0.9 + n * 2.1), 3);
  return min(1, (glow + pull * 0.3) * across * smooth(-0.012, 0.008, behind));
};

/** Contribute: many streams, one point. */
const gather: Light = (x, y, t, pull, aspect) => {
  const dx = x - 0.9;
  const dy = (y - 0.4) * aspect;
  const d = hypot(dx, dy);
  const falloff = 1 - smooth(0.2, 0.74, d);
  if (falloff <= 0) return 0;
  const turn = atan2(dy, dx) + 0.55 * sin(d * 5.2 - t * 0.22) + pull * 0.2;
  const stream = pow(0.5 + 0.5 * sin(turn * 13), 3.2);
  const pulse = 0.62 + 0.38 * sin(d * 34 + t * 1.5 + 2 * sin(turn * 4));
  return min(1, stream * pulse * falloff * 1.2 + exp(-d * d * 120) * 1.1 + pull * 0.2 * falloff);
};

/** Partnerships: two strands wound into one. */
const strands: Light = (x, y, t, pull) => {
  const fade = 1 - smooth(0.55, 0.9, y);
  if (fade <= 0) return 0;
  const middle = 0.7 + 0.03 * sin(y * 2.6 + t * 0.17);
  const turn = y * 9.6 + 0.4 + t * 0.26;
  const strand = (phase: number) => {
    const depth = 0.5 + 0.5 * cos(turn + phase); // 1 at the front, 0 at the back
    const off = x - middle - 0.19 * sin(turn + phase) - pull * 0.02;
    const width = 0.045 + 0.04 * depth;
    const lines = 0.74 + 0.26 * sin((off / width) * 5.5);
    return exp(-((off / width) ** 2)) * (0.42 + 0.66 * depth) * lines;
  };
  return min(1, (max(strand(0), strand(Math.PI)) * 1.2 + pull * 0.2) * fade);
};

/** Integrity: the same curve, run after run. */
const RUNS = 11;
const repeat: Light = (x, y, t, pull) => {
  const edge = smooth(0.2, 0.62, x);
  if (edge <= 0) return 0;
  const peak = exp(-(((x - 0.74) / 0.1) ** 2)) + 0.42 * exp(-(((x - 0.92) / 0.05) ** 2)) + 0.24 * exp(-(((x - 0.55) / 0.05) ** 2));
  const curve = peak * (0.17 + 0.012 * sin(t * 0.5)) + 0.006 * sin(x * 40 + t * 0.8);
  const run = ((y + curve + pull * 0.012 - 0.26) / 0.64) * RUNS;
  const n = Math.round(run);
  if (n < 0 || n >= RUNS) return 0;
  const line = exp(-(((run - n) / 0.17) ** 2));
  // one run at a time is being drawn again
  const now = exp(-((((t * 0.8) % (RUNS + 4)) - n) ** 2));
  return min(1, line * (0.42 + 0.5 * peak + 0.5 * now + pull * 0.4) * edge);
};

/** One opportunity: a small model, and what moves around it. */
const orbit: Light = (x, y, t, pull, aspect) => {
  const dx = x - 0.68;
  const dy = (y - 0.4) * aspect;
  const d = hypot(dx, dy);
  const R = 0.165;
  let v = 0;
  if (d < R) {
    // a ball lit from the upper right, turning slowly
    const z = sqrt(R * R - d * d) / R;
    const lit = max(0, (dx / R) * 0.55 - (dy / R) * 0.5 + z * 0.62);
    v = pow(lit, 1.5) * (0.82 + 0.18 * sin((dy / R) * 13 + (dx / R) * 3 + t * 0.6)) + 0.05;
  }
  for (let i = 0; i < 2; i++) {
    const tilt = i ? 0.62 : -0.42;
    const a = dx * cos(tilt) + dy * sin(tilt);
    const b = (-dx * sin(tilt) + dy * cos(tilt)) / 0.3;
    const size = i ? 0.33 : 0.26;
    const behind = b < 0 && d < R;
    if (behind) continue;
    const ring = exp(-(((hypot(a, b) - size) / 0.024) ** 2));
    const lead = cos(atan2(b, a) - t * (i ? 0.32 : -0.45) - i * 2);
    v = max(v, ring * (0.46 + 0.75 * pow(max(0, lead), 5)));
  }
  return min(1, v + pull * 0.3 * exp(-d * 5));
};

export const FIELD_SHAPES: Record<FieldShape, Light> = { folds, signal, tracks, gather, strands, repeat, orbit };
