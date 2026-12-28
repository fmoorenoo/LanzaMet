import { msg, Msg } from '../i18n/i18n.model';
import { IsoDate, LocationId, TideExtreme } from '../models';
import { harmonicExtremes, moonAge } from '../tides/harmonics';
import { TIDE_CONSTANTS } from '../tides/tide-constants';
import { addHours, islandDateKey, islandDayStart, islandHour, TIME, toDate } from '../utils/time';
import { dateFromKey, dayStart } from './moment.insight';
import { tideHeight } from './tide.insight';

/** A month: "2026-12". */
export type MonthKey = string;

/** The weeks of big tides (new and full moon) and of small ones (quarters). */
export type TideSize = 'vivas' | 'muertas';
export type MoonPhase = 'nueva' | 'creciente' | 'llena' | 'menguante';

export interface TideTableDay {
  readonly date: IsoDate;
  readonly highs: readonly TideExtreme[];
  readonly lows: readonly TideExtreme[];
  /** Only on the days around each fortnight's biggest and smallest tides. */
  readonly size: TideSize | null;
  /** On the day the Moon reaches it. */
  readonly moon: MoonPhase | null;
}

/** Times are an estimate: said to the nearest five minutes, as everywhere else. */
const STEP = 5 * TIME.MINUTE;
/** Tides grow and shrink over a fortnight: a day is its peak if none within six days beats it. */
const REACH = 6;
/** Hours in which a low tide is of use to someone walking the shore, all year round. */
const DAYLIGHT = { from: 8, to: 18 } as const;
const BEST_LOWS = 4;

export const monthOf = (day: IsoDate): MonthKey => day.slice(0, 7);

export function addMonths(month: MonthKey, count: number): MonthKey {
  const [year, index] = month.split('-').map(Number);
  return new Date(Date.UTC(year, index - 1 + count, 1)).toISOString().slice(0, 7);
}

export function daysIn(month: MonthKey): number {
  const [year, index] = month.split('-').map(Number);
  return new Date(Date.UTC(year, index, 0)).getUTCDate();
}

const PHASES: readonly MoonPhase[] = ['nueva', 'creciente', 'llena', 'menguante'];

/** The phase reached between two moments a day apart, if any. */
function phaseBetween(from: Date, to: Date): MoonPhase | null {
  const a = moonAge(from.getTime()) / 90;
  let b = moonAge(to.getTime()) / 90;
  if (b < a) b += 4;
  const next = Math.ceil(a);
  return next < b ? PHASES[next % 4] : null;
}

/** Every day of a month at a place, from the astronomical tide alone; null for an unknown place. */
export function tideTable(place: LocationId, month: MonthKey): TideTableDay[] | null {
  const constants = TIDE_CONSTANTS[place];
  if (!constants) return null;
  const count = daysIn(month);
  // Some days either side, to know which tides are the biggest of their fortnight.
  const first = dayStart(`${month}-01`);
  const starts = Array.from({ length: count + 2 * (REACH + 1) + 1 }, (_, i) =>
    islandDayStart(first, i - REACH - 1),
  );
  const extremes = harmonicExtremes(
    constants,
    starts[0].getTime(),
    starts[starts.length - 1].getTime(),
  ).map((e) => ({ ...e, at: Math.round(e.at / STEP) * STEP }));

  const days = starts.slice(0, -1).map((start, i) => {
    const end = starts[i + 1];
    const own = extremes.filter((e) => e.at >= start.getTime() && e.at < end.getTime());
    const list = (isHigh: boolean) =>
      own
        .filter((e) => e.isHigh === isHigh)
        .map((e): TideExtreme => ({
          kind: isHigh ? 'pleamar' : 'bajamar',
          time: new Date(e.at).toISOString(),
          heightM: e.heightM,
        }));
    const highs = list(true);
    const lows = list(false);
    const mean = (tides: readonly TideExtreme[]) =>
      tides.reduce((sum, e) => sum + e.heightM, 0) / Math.max(1, tides.length);
    return { start, end, highs, lows, range: mean(highs) - mean(lows) };
  });

  /** The day that tops its fortnight, or `null` beyond what was worked out. */
  const peaks = (sign: 1 | -1) =>
    days.map(({ range }, i) => {
      const near = days.slice(Math.max(0, i - REACH), i + REACH + 1);
      return near.every((d) => sign * d.range <= sign * range);
    });
  const biggest = peaks(1);
  const smallest = peaks(-1);
  const around = (list: readonly boolean[], i: number) => list[i - 1] || list[i] || list[i + 1];

  return days.slice(REACH + 1, REACH + 1 + count).map(({ start, end, highs, lows }, n) => {
    const i = n + REACH + 1;
    return {
      date: islandDateKey(addHours(start, 12)),
      highs,
      lows,
      size: around(biggest, i) ? 'vivas' : around(smallest, i) ? 'muertas' : null,
      moon: phaseBetween(start, end),
    };
  });
}

/** The month's lowest tides by day, one a day, in date order: for rock pools, fishing or a long beach. */
export function bestLows(days: readonly TideTableDay[]): TideExtreme[] {
  return days
    .flatMap((day) => {
      const byDay = day.lows.filter((e) => {
        const hour = islandHour(toDate(e.time));
        return hour >= DAYLIGHT.from && hour <= DAYLIGHT.to;
      });
      return byDay.length > 0 ? [byDay.reduce((a, b) => (b.heightM < a.heightM ? b : a))] : [];
    })
    .sort((a, b) => a.heightM - b.heightM)
    .slice(0, BEST_LOWS)
    .sort((a, b) => a.time.localeCompare(b.time));
}

// ── In words: the same on screen and in the HTML the Worker serves ───

export interface TideCell {
  readonly time: Msg;
  readonly height: Msg;
}

export interface TideRow {
  readonly date: IsoDate;
  /** "lun 28" */
  readonly label: Msg;
  readonly highs: readonly TideCell[];
  readonly lows: readonly TideCell[];
  readonly size: Msg | null;
  readonly moon: Msg | null;
}

const cell = (e: TideExtreme): TideCell => ({
  time: msg('common.value', { value: { time: e.time } }),
  height: tideHeight(e.heightM, 'mean-sea-level'),
});

export function tideRows(days: readonly TideTableDay[]): TideRow[] {
  return days.map((day) => ({
    date: day.date,
    label: msg('tides.day', {
      weekday: { weekday: dateFromKey(day.date), style: 'short' },
      day: Number(day.date.slice(8)),
    }),
    highs: day.highs.map(cell),
    lows: day.lows.map(cell),
    size: day.size && msg(`tides.size.${day.size}`),
    moon: day.moon && msg(`tides.moon.${day.moon}`),
  }));
}

/** "Domingo 27, a las 10:05: −1,2 m" */
export function bestLowWords(low: TideExtreme): Msg {
  const at = toDate(low.time);
  return msg('tides.best.item', {
    weekday: { weekday: at, style: 'long' },
    day: Number(islandDateKey(at).slice(8)),
    time: { time: low.time },
    height: tideHeight(low.heightM, 'mean-sea-level'),
  });
}

/** "10:20", "10:20 y 22:45" */
function times(list: readonly TideExtreme[]): Msg | null {
  const all = list.map((e) => msg('common.value', { value: { time: e.time } }));
  return all.length === 0 ? null : all.reduce((a, b) => msg('common.and', { a, b }));
}

/** "Pleamar hacia las 04:20 y 16:55; bajamar hacia las 10:45 y 22:55." */
export function tidesOfDay(day: Pick<TideTableDay, 'highs' | 'lows'> | undefined): Msg | null {
  const high = day && times(day.highs);
  const low = day && times(day.lows);
  return high && low ? msg('served.tides', { high, low }) : null;
}

/** One day's tides at a place, in words, without working out its month; null for an unknown place. */
export function dayTides(place: LocationId, day: IsoDate): Msg | null {
  const constants = TIDE_CONSTANTS[place];
  if (!constants) return null;
  const start = dayStart(day);
  const extremes = harmonicExtremes(
    constants,
    start.getTime(),
    islandDayStart(start, 1).getTime(),
  ).map((e): TideExtreme => ({
    kind: e.isHigh ? 'pleamar' : 'bajamar',
    time: new Date(Math.round(e.at / STEP) * STEP).toISOString(),
    heightM: e.heightM,
  }));
  const of = (kind: TideExtreme['kind']) => extremes.filter((e) => e.kind === kind);
  return tidesOfDay({ highs: of('pleamar'), lows: of('bajamar') });
}

/** The line under the title: today's tides, with their date. */
export function todayLine(days: readonly TideTableDay[], today: IsoDate): Msg | null {
  const tides = tidesOfDay(days.find((d) => d.date === today));
  return tides && msg('tides.today', { date: { date: today }, tides });
}
