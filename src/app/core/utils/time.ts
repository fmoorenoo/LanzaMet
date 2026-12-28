import { IsoDate, IsoInstant } from '../models';

/*
 * Island time, independent of language. Words for days and durations live in
 * the i18n layer (core/i18n/translate.ts).
 */

/** Every time in the product is shown in island time, wherever the visitor is. */
export const ISLAND_TIME_ZONE = 'Atlantic/Canary';

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const offsetFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: ISLAND_TIME_ZONE,
  timeZoneName: 'shortOffset',
  hour: 'numeric',
});

// 24-hour island time reads the same in every language the app speaks.
const timeFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: ISLAND_TIME_ZONE,
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

function readOffset(time: number): number {
  const label = offsetFormatter.formatToParts(time).find((p) => p.type === 'timeZoneName')?.value;
  const match = /GMT([+-])(\d{1,2})(?::(\d{2}))?/.exec(label ?? '');
  return match ? (match[1] === '-' ? -1 : 1) * (Number(match[2]) * 60 + Number(match[3] ?? 0)) : 0;
}

/** A UTC day's offset, or null on the two days a year it changes. */
const dayOffsets = new Map<number, number | null>();
const hourOffsets = new Map<number, number>();

/**
 * Minutes ahead of UTC in Lanzarote at a given instant (0 in winter, 60 in summer).
 * Asking `Intl` is slow and a week of nine places asks thousands of times, so
 * a whole day is answered from its two ends.
 */
export function islandOffsetMinutes(date: Date): number {
  const dayKey = Math.floor(date.getTime() / DAY);
  let ofDay = dayOffsets.get(dayKey);
  if (ofDay === undefined) {
    const first = readOffset(dayKey * DAY);
    ofDay = first === readOffset((dayKey + 1) * DAY - 1) ? first : null;
    dayOffsets.set(dayKey, ofDay);
  }
  if (ofDay !== null) return ofDay;

  const hourKey = Math.floor(date.getTime() / HOUR);
  let ofHour = hourOffsets.get(hourKey);
  if (ofHour === undefined) {
    ofHour = readOffset(date.getTime());
    hourOffsets.set(hourKey, ofHour);
  }
  return ofHour;
}

function shifted(date: Date): Date {
  return new Date(date.getTime() + islandOffsetMinutes(date) * MINUTE);
}

/** Fractional local hour of the day, 0 ≤ h < 24. */
export function islandHour(date: Date): number {
  const local = shifted(date);
  return local.getUTCHours() + local.getUTCMinutes() / 60;
}

const dateKeys = new Map<number, IsoDate>();

export function islandDateKey(date: Date): IsoDate {
  // The island is whole hours from UTC, so the date can't change within one.
  const hourKey = Math.floor(date.getTime() / HOUR);
  let key = dateKeys.get(hourKey);
  if (key === undefined) {
    key = shifted(date).toISOString().slice(0, 10);
    dateKeys.set(hourKey, key);
  }
  return key;
}

/** UTC instant of local midnight for the island day containing `date`. */
export function startOfIslandDay(date: Date): Date {
  const local = shifted(date);
  const midnightAsUtc = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate());
  const guess = new Date(midnightAsUtc - islandOffsetMinutes(date) * MINUTE);
  return new Date(midnightAsUtc - islandOffsetMinutes(guess) * MINUTE);
}

/** UTC instant for a local wall-clock hour on the island day of `date`. */
export function atIslandHour(date: Date, hour: number): Date {
  const start = startOfIslandDay(date);
  const naive = new Date(start.getTime() + hour * HOUR);
  const drift = islandOffsetMinutes(start) - islandOffsetMinutes(naive);
  return new Date(naive.getTime() + drift * MINUTE);
}

export function addHours(date: Date, hours: number): Date {
  return new Date(date.getTime() + hours * HOUR);
}

/** Local midnight `days` island days after the day containing `date` (DST-safe). */
export function islandDayStart(date: Date, days = 0): Date {
  return startOfIslandDay(addHours(startOfIslandDay(date), days * 24 + 12));
}

export function toDate(value: IsoInstant | Date): Date {
  return typeof value === 'string' ? new Date(value) : value;
}

/** "16:40" */
export function formatTime(value: IsoInstant | Date): string {
  return timeFormatter.format(toDate(value));
}

export function minutesBetween(a: IsoInstant | Date, b: IsoInstant | Date): number {
  return (toDate(b).getTime() - toDate(a).getTime()) / MINUTE;
}

export const TIME = { MINUTE, HOUR } as const;
