/*
 * The tide constants of each place, worked out from a year of the sea level
 * the site already shows (Météo-France SMOC, through Open-Meteo, CC BY 4.0):
 *
 *   node scripts/tide-constants.ts [last day, YYYY-MM-DD]
 *
 * Writes src/app/core/tides/tide-constants.ts. It first fits ten months and
 * checks itself against the two it left out; past MAX_ERROR_MIN it writes
 * nothing. They hardly change: once a year is more than enough.
 */
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  CONSTITUENTS,
  harmonicExtremes,
  type TideConstants,
  waveAt,
} from '../src/app/core/tides/harmonics.ts';

/** The points of LOCATIONS (src/app/core/data/locations.ts → coverage.sea). */
const POINTS: Record<string, readonly [number, number]> = {
  'puerto-del-carmen': [28.875, -13.625],
  arrecife: [28.875, -13.541667],
  'playa-blanca': [28.875, -13.791667],
  'costa-teguise': [28.958333, -13.375],
  famara: [29.208333, -13.708333],
  'la-santa': [29.125, -13.791667],
  orzola: [29.291667, -13.458333],
  arrieta: [29.125, -13.291667],
  'el-golfo': [28.958333, -13.875],
};
const MAX_ERROR_MIN = 8;
const HOUR = 3_600_000;
const RAD = Math.PI / 180;

const last = process.argv[2] ?? new Date(Date.now() - 7 * 24 * HOUR).toISOString().slice(0, 10);
const first = new Date(Date.parse(last) - 365 * 24 * HOUR).toISOString().slice(0, 10);

function solve(a: number[][], b: number[]): number[] {
  const n = b.length;
  for (let i = 0; i < n; i++) {
    let pivot = i;
    for (let r = i; r < n; r++) if (Math.abs(a[r][i]) > Math.abs(a[pivot][i])) pivot = r;
    [a[i], a[pivot]] = [a[pivot], a[i]];
    [b[i], b[pivot]] = [b[pivot], b[i]];
    for (let r = i + 1; r < n; r++) {
      const m = a[r][i] / a[i][i];
      for (let c = i; c < n; c++) a[r][c] -= m * a[i][c];
      b[r] -= m * b[i];
    }
  }
  const x = new Array<number>(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let value = b[i];
    for (let c = i + 1; c < n; c++) value -= a[i][c] * x[c];
    x[i] = value / a[i][i];
  }
  return x;
}

/** Least squares: the mean level and each constituent's height and delay. */
function fit(times: readonly number[], levels: readonly number[]) {
  const n = 1 + 2 * CONSTITUENTS.length;
  const a = Array.from({ length: n }, () => new Array<number>(n).fill(0));
  const b = new Array<number>(n).fill(0);
  times.forEach((ms, i) => {
    const row = [1];
    for (const name of CONSTITUENTS) {
      const [factor, angle] = waveAt(name, ms);
      row.push(factor * Math.cos(angle * RAD), factor * Math.sin(angle * RAD));
    }
    for (let r = 0; r < n; r++) {
      b[r] += row[r] * levels[i];
      for (let c = 0; c < n; c++) a[r][c] += row[r] * row[c];
    }
  });
  const x = solve(a, b);
  const constants: TideConstants = CONSTITUENTS.map((_, i) => {
    const [c, s] = [x[1 + 2 * i], x[2 + 2 * i]];
    return [
      Math.round(Math.hypot(c, s) * 1e4) / 1e4,
      Math.round(((Math.atan2(s, c) / RAD + 360) % 360) * 10) / 10,
    ];
  });
  return { mean: x[0], constants };
}

/** Highs and lows of the hourly series, minutes apart from the constants' (sorted). */
function errors(times: readonly number[], levels: readonly number[], constants: TideConstants) {
  const predicted = harmonicExtremes(
    constants,
    times[0] - 3 * HOUR,
    times[times.length - 1] + 3 * HOUR,
  );
  const minutes: number[] = [];
  for (let i = 1; i < levels.length - 1; i++) {
    const [a, b, c] = [levels[i - 1], levels[i], levels[i + 1]];
    const isHigh = b >= a && b > c;
    if (!isHigh && !(b <= a && b < c)) continue;
    const at = times[i] + ((0.5 * (a - c)) / (a - 2 * b + c)) * HOUR;
    const gaps = predicted.filter((e) => e.isHigh === isHigh).map((e) => Math.abs(e.at - at));
    minutes.push(Math.min(...gaps) / 60_000);
  }
  return minutes.sort((a, b) => a - b);
}

const points = Object.values(POINTS);
const url =
  'https://marine-api.open-meteo.com/v1/marine?hourly=sea_level_height_msl&timeformat=unixtime&timezone=GMT' +
  `&latitude=${points.map((p) => p[0]).join()}&longitude=${points.map((p) => p[1]).join()}` +
  `&start_date=${first}&end_date=${last}`;
const answer = (await (await fetch(url)).json()) as
  { hourly: { time: number[]; sea_level_height_msl: (number | null)[] } }[] | { reason: string };
if (!Array.isArray(answer)) throw new Error(answer.reason);

const lines: string[] = [];
const means: number[] = [];
Object.keys(POINTS).forEach((id, z) => {
  const { time, sea_level_height_msl: raw } = answer[z].hourly;
  const known = time.flatMap((t, i) => (raw[i] === null ? [] : [[t * 1000, raw[i]] as const]));
  if (known.length < 300 * 24)
    throw new Error(`${id}: solo ${known.length} horas con nivel del mar`);
  const times = known.map((k) => k[0]);
  const levels = known.map((k) => k[1]);
  // In stretches of a month, as the tables use them.
  const cut = Math.floor((times.length * 10) / 12);
  const trial = fit(times.slice(0, cut), levels.slice(0, cut)).constants;
  const off = [cut, Math.floor((cut + times.length) / 2)].flatMap((from, i, starts) =>
    errors(times.slice(from, starts[i + 1]), levels.slice(from, starts[i + 1]), trial),
  );
  off.sort((a, b) => a - b);
  const [median, p90] = [0.5, 0.9].map((q) => off[Math.floor(off.length * q)]);
  console.log(`${id}: mediana ${median.toFixed(1)} min, 9 de cada 10 en ${p90.toFixed(1)} min`);
  if (p90 > MAX_ERROR_MIN) throw new Error(`${id}: demasiado error; no se escribe nada`);
  const { mean, constants } = fit(times, levels);
  means.push(mean);
  lines.push(`  '${id}': [${constants.map(([h, d]) => `[${h}, ${d}]`).join(', ')}],`);
});
const mean = means.reduce((a, b) => a + b, 0) / means.length;
console.log(
  `nivel medio: ${mean.toFixed(3)} m (de ${Math.min(...means).toFixed(3)} a ${Math.max(...means).toFixed(3)})`,
);

writeFileSync(
  fileURLToPath(new URL('../src/app/core/tides/tide-constants.ts', import.meta.url)),
  `import { LocationId } from '../models';
import { TideConstants } from './harmonics';

/*
 * Written by scripts/tide-constants.ts; don't edit by hand. Fitted to the sea
 * level of Météo-France SMOC, through Open-Meteo.com (CC BY 4.0), from
 * ${first} to ${last}.
 */

// prettier-ignore
export const TIDE_CONSTANTS: Readonly<Record<LocationId, TideConstants>> = {
${lines.join('\n')}
};
`,
);
