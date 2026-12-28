/*
 * The tide from the Sun and the Moon alone. Each constituent is a wave of
 * known speed; a place gives it a height and a delay (its constants, in
 * tide-constants.ts), and their sum is the astronomical tide of any date,
 * with no forecast to ask for. Pure and without imports, so the script that
 * works the constants out (scripts/tide-constants.ts) runs this same file.
 *
 * Astronomical arguments and nodal corrections as in Schureman (1958) and the
 * Admiralty method; angles in degrees, times in milliseconds since 1970 (UTC).
 */

const RAD = Math.PI / 180;
const HOUR = 3_600_000;
const DAY = 24 * HOUR;
/** Highs and lows are some six hours apart: none is missed by looking every two. */
const STEP = 2 * HOUR;

/** Multiples of: hour angle, Moon's longitude, Sun's, lunar perigee, solar perigee. */
type Doodson = readonly [number, number, number, number, number];
/** Amplitude factor and phase shift (degrees) from the Moon's node, over 18.6 years. */
type Nodal = (cosN: number, sinN: number) => readonly [number, number];

const none: Nodal = () => [1, 0];
const m2: Nodal = (c, s) => [1 - 0.037 * c, -2.14 * s];
const o1: Nodal = (c, s) => [1.009 + 0.187 * c, 10.8 * s];

const WAVES = {
  M2: [[2, -2, 2, 0, 0], 0, m2],
  S2: [[2, 0, 0, 0, 0], 0, none],
  N2: [[2, -3, 2, 1, 0], 0, m2],
  K2: [[2, 0, 2, 0, 0], 0, (c, s) => [1.024 + 0.286 * c, -17.74 * s]],
  '2N2': [[2, -4, 2, 2, 0], 0, m2],
  MU2: [[2, -4, 4, 0, 0], 0, m2],
  NU2: [[2, -3, 4, -1, 0], 0, m2],
  L2: [[2, -1, 2, -1, 0], 180, m2],
  T2: [[2, 0, -1, 0, 1], 0, none],
  K1: [[1, 0, 1, 0, 0], 90, (c, s) => [1.006 + 0.115 * c, -8.86 * s]],
  O1: [[1, -2, 1, 0, 0], 270, o1],
  P1: [[1, 0, -1, 0, 0], 270, none],
  Q1: [[1, -3, 1, 1, 0], 270, o1],
  M4: [[4, -4, 4, 0, 0], 0, (c, s) => [(1 - 0.037 * c) ** 2, -4.28 * s]],
  MS4: [[4, -2, 2, 0, 0], 0, m2],
} as const satisfies Record<string, readonly [Doodson, number, Nodal]>;

export type Constituent = keyof typeof WAVES;
export const CONSTITUENTS = Object.keys(WAVES) as readonly Constituent[];

/** Per constituent, in the order of CONSTITUENTS: height (metres) and delay (degrees). */
export type TideConstants = readonly (readonly [number, number])[];

export interface HarmonicExtreme {
  readonly isHigh: boolean;
  /** Milliseconds since 1970. */
  readonly at: number;
  /** Metres around the place's mean level. */
  readonly heightM: number;
}

function sky(ms: number) {
  const T = (ms / DAY + 2_440_587.5 - 2_451_545) / 36_525;
  return {
    hour: ((ms % DAY) / HOUR) * 15,
    moon: 218.3164477 + 481_267.88123421 * T,
    sun: 280.46646 + 36_000.76983 * T,
    perigee: 83.3532465 + 4_069.0137287 * T,
    node: 125.04452 - 1_934.136261 * T,
    sunPerigee: 282.93735 + 1.71946 * T,
  };
}

/** A constituent at a moment: its amplitude factor and its angle, degrees. */
export function waveAt(name: Constituent, ms: number): readonly [number, number] {
  const a = sky(ms);
  const [[t, s, h, p, p1], constant, nodal] = WAVES[name] as readonly [Doodson, number, Nodal];
  const [factor, shift] = nodal(Math.cos(a.node * RAD), Math.sin(a.node * RAD));
  const angle =
    t * a.hour + s * a.moon + h * a.sun + p * a.perigee + p1 * a.sunPerigee + constant + shift;
  return [factor, angle];
}

/** Highs and lows within [from, to), in order. */
export function harmonicExtremes(
  constants: TideConstants,
  from: number,
  to: number,
): HarmonicExtreme[] {
  // Over a month the slow terms are as good as fixed: each wave becomes one
  // cosine, with its speed measured over an hour within the same UTC day.
  const noon = Math.floor((from + to) / 2 / DAY) * DAY + 12 * HOUR;
  const waves = CONSTITUENTS.map((name, i) => {
    const [height, delay] = constants[i];
    const [factor, angle] = waveAt(name, noon);
    return {
      height: height * factor,
      angle: (angle - delay) * RAD,
      speed: ((waveAt(name, noon + HOUR)[1] - angle) * RAD) / HOUR,
    };
  });
  /** How fast the sea rises (m/ms), and how that changes. */
  const slope = (ms: number): readonly [number, number] => {
    let [rise, bend] = [0, 0];
    for (const w of waves) {
      const angle = w.angle + w.speed * (ms - noon);
      rise -= w.height * w.speed * Math.sin(angle);
      bend -= w.height * w.speed * w.speed * Math.cos(angle);
    }
    return [rise, bend];
  };
  const level = (ms: number) =>
    waves.reduce((sum, w) => sum + w.height * Math.cos(w.angle + w.speed * (ms - noon)), 0);

  const found: HarmonicExtreme[] = [];
  let [before] = slope(from);
  for (let start = from; start < to; start += STEP) {
    const [after] = slope(start + STEP);
    if (before > 0 !== after > 0) {
      // Where the straight line between both says, and twice closer from there.
      let at = start + (STEP * before) / (before - after);
      for (let i = 0; i < 2; i++) {
        const [rise, bend] = slope(at);
        at -= rise / bend;
      }
      if (at >= from && at < to) found.push({ isHigh: before > 0, at, heightM: level(at) });
    }
    before = after;
  }
  return found;
}

/**
 * How far the Moon is ahead of the Sun, 0–360°: 0 new, 90 first quarter, 180
 * full, 270 last quarter. With the main terms of both orbits, good to about
 * half an hour.
 */
export function moonAge(ms: number): number {
  const { moon, sun, perigee, node, sunPerigee } = sky(ms);
  const m = (moon - perigee) * RAD;
  const s = (sun - sunPerigee) * RAD;
  const d = (moon - sun) * RAD;
  const f = (moon - node) * RAD;
  const moonAt =
    moon +
    6.289 * Math.sin(m) +
    1.274 * Math.sin(2 * d - m) +
    0.658 * Math.sin(2 * d) +
    0.214 * Math.sin(2 * m) -
    0.185 * Math.sin(s) -
    0.114 * Math.sin(2 * f) +
    0.059 * Math.sin(2 * d - 2 * m) +
    0.057 * Math.sin(2 * d - s - m) +
    0.053 * Math.sin(2 * d + m) +
    0.046 * Math.sin(2 * d - s) -
    0.041 * Math.sin(s - m) -
    0.035 * Math.sin(d);
  const sunAt = sun + 1.915 * Math.sin(s) + 0.02 * Math.sin(2 * s);
  return (((moonAt - sunAt) % 360) + 360) % 360;
}
