import { msg, Msg } from '../i18n/i18n.model';
import {
  DailyForecast,
  IsoDate,
  LocationId,
  SkyCondition,
  WeatherSnapshot,
  ZoneConditions,
} from '../models';
import { addHours, atIslandHour, islandDateKey } from '../utils/time';
import { islandSummary } from './island.insight';
import { DAY_HOUR, dateFromKey, zoneAt } from './moment.insight';
import { skyPhrase } from './sky.insight';
import { dayTides } from './tide-table.insight';
import { dayChange, dayPhrase } from './week.insight';
import { readWind } from './wind.insight';

/*
 * "What will it be like tomorrow in Lanzarote?", for the whole island. One
 * function writes every word of the page (/manana): the app shows them and
 * the Worker puts them in the HTML (served/served-today.ts), so the two can't
 * tell different things. Pure.
 */

export interface TomorrowPart {
  readonly sky: SkyCondition;
  readonly isDaylight: boolean;
}

export interface TomorrowZone {
  readonly id: LocationId;
  readonly sky: SkyCondition;
  readonly maxWindKmh: number;
  readonly windFromDegrees: number;
}

export interface TomorrowView {
  readonly day: IsoDate;
  /** Every text of the page, by the name of its place in it. */
  readonly words: Readonly<Record<string, Msg | null>>;
  /** What each part of the day and each zone needs to be drawn. */
  readonly parts: readonly TomorrowPart[];
  readonly zones: readonly TomorrowZone[];
}

/** The parts of the day people plan by, in island hours [from, to). */
const PARTS = [
  { from: 8, to: 13, isDaylight: true },
  { from: 13, to: 20, isDaylight: true },
  { from: 20, to: 24, isDaylight: false },
] as const;

/** From the plainest to the one worth warning about: a tie is told by the worse of the two. */
const SKIES: readonly SkyCondition[] = [
  'despejado',
  'poco-nuboso',
  'nuboso',
  'cubierto',
  'calima',
  'lluvia',
];

function commonSky(list: readonly SkyCondition[]): SkyCondition {
  const count = (sky: SkyCondition) => list.filter((s) => s === sky).length;
  return SKIES.reduce((best, sky) => (count(sky) >= count(best) ? sky : best));
}

const lowest = (values: readonly number[]) => Math.min(...values);
const highest = (values: readonly number[]) => Math.max(...values);

/** The island's day: its extremes of temperature, and the sky and wind of most of its places. */
function islandDay(days: readonly DailyForecast[]): DailyForecast {
  const byWind = [...days].sort((a, b) => a.maxWindKmh - b.maxWindKmh);
  return {
    ...byWind[Math.floor(byWind.length / 2)],
    minC: lowest(days.map((d) => d.minC)),
    maxC: highest(days.map((d) => d.maxC)),
    sky: commonSky(days.map((d) => d.sky)),
    precipitationChance: highest(days.map((d) => d.precipitationChance)),
  };
}

/** The wind of many hours and places as one: its mean speed, and the direction they add up to. */
function meanWind(hours: readonly WeatherSnapshot[]) {
  let [x, y, speed, gust] = [0, 0, 0, 0];
  for (const { wind } of hours) {
    const angle = (wind.fromDegrees * Math.PI) / 180;
    x += wind.speedKmh * Math.cos(angle);
    y += wind.speedKmh * Math.sin(angle);
    speed += wind.speedKmh;
    gust += wind.gustKmh;
  }
  return {
    speedKmh: Math.round(speed / hours.length),
    gustKmh: Math.round(gust / hours.length),
    fromDegrees: ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360,
  };
}

const degrees = (value: number) => msg('common.degrees', { value: Math.round(value) });

/** "17–21°", or "19°" when both are the same. */
function temperatures(min: number, max: number): Msg {
  const [low, high] = [Math.round(min), Math.round(max)];
  return low === high ? degrees(low) : msg('tomorrow.temps', { min: low, max: high });
}

/** "1,0–2,5 m": the lowest and the highest waves around the island; null without a sea forecast. */
function waves(zones: readonly ZoneConditions[]): Msg | null {
  const heights = zones.flatMap((z) => (z.sea ? [z.sea.current.waveHeightM] : []));
  if (heights.length === 0) return null;
  return msg('tomorrow.waves', {
    low: { decimal: lowest(heights), digits: 1 },
    high: { decimal: highest(heights), digits: 1 },
  });
}

const upTo = (kmh: number) => msg('tomorrow.wind', { speed: Math.round(kmh) });
const chance = (share: number) => {
  const percent = Math.round(share * 100);
  return msg(percent === 0 ? 'tomorrow.noRain' : 'tomorrow.rain', { chance: percent });
};
/** On its own it opens with a capital; after "Hoy:" it doesn't. */
const alone = (value: Msg) => msg('common.value', { value });
const today = (value: Msg) => msg('tomorrow.today', { value });

/**
 * Tomorrow as the forecast sees it now, or null while it doesn't reach that
 * far. `place` is only for the tide, which each coast has at its own time.
 */
export function readTomorrow(
  zones: readonly ZoneConditions[],
  place: { readonly id: LocationId; readonly name: string },
  now: Date,
): TomorrowView | null {
  const todayKey = islandDateKey(now);
  const day = islandDateKey(addHours(dateFromKey(todayKey), 24));
  const list = zones.flatMap((zone) => {
    const daily = zone.weather.daily.find((d) => d.date === day);
    const before = zone.weather.daily.find((d) => d.date === todayKey);
    return daily && before ? [{ zone, daily, before }] : [];
  });
  if (list.length === 0) return null;

  const noon = atIslandHour(dateFromKey(day), DAY_HOUR);
  const atNoon = list.map(({ zone }) => zoneAt(zone, noon));
  const next = islandDay(list.map((l) => l.daily));
  const before = islandDay(list.map((l) => l.before));
  const peak = (days: readonly DailyForecast[]) => highest(days.map((d) => d.maxWindKmh));
  const wavesNow = waves(list.map((l) => l.zone));

  const words: Record<string, Msg | null> = {
    date: msg('tomorrow.date', {
      weekday: { weekday: dateFromKey(day), style: 'long' },
      date: { date: day },
    }),
    lead: msg('tomorrow.lead', { phrase: dayPhrase(next), min: next.minC, max: next.maxC }),
    summary: islandSummary(atNoon),
    change: dayChange(before, next),
    temp: temperatures(next.minC, next.maxC),
    'temp.today': today(temperatures(before.minC, before.maxC)),
    wind: alone(upTo(peak(list.map((l) => l.daily)))),
    'wind.today': today(upTo(peak(list.map((l) => l.before)))),
    waves: waves(atNoon) ?? msg('tomorrow.unknown'),
    'waves.today': wavesNow && msg('tomorrow.now', { value: wavesNow }),
    rain: alone(chance(next.precipitationChance)),
    'rain.today': today(chance(before.precipitationChance)),
    tides: null,
    sun:
      next.sunrise && next.sunset
        ? msg('today.sun.day', { sunrise: { time: next.sunrise }, sunset: { time: next.sunset } })
        : null,
  };
  const tides = dayTides(place.id, day);
  if (tides) words['tides'] = msg('tomorrow.tides', { tides, place: place.name });

  const parts = PARTS.map((part, i): TomorrowPart => {
    const from = atIslandHour(dateFromKey(day), part.from).getTime();
    const to = atIslandHour(dateFromKey(day), part.to).getTime();
    const hours = list.flatMap(({ zone }) =>
      zone.weather.hourly.filter((h) => Date.parse(h.time) >= from && Date.parse(h.time) < to),
    );
    const sky = hours.length > 0 ? commonSky(hours.map((h) => h.sky)) : next.sky;
    if (hours.length > 0) {
      const temps = hours.map((h) => h.temperatureC);
      const wind = meanWind(hours);
      const reading = readWind(wind);
      words[`part${i}.sky`] = skyPhrase(sky, part.isDaylight);
      words[`part${i}.temp`] = temperatures(lowest(temps), highest(temps));
      words[`part${i}.wind`] =
        reading.level > 0
          ? msg('tomorrow.part.wind', { wind: reading.labelFrom, speed: wind.speedKmh })
          : reading.label;
    }
    return { sky, isDaylight: part.isDaylight };
  });

  list.forEach(({ zone, daily }, i) => {
    const { id } = zone.location;
    const { sea } = atNoon[i];
    words[`${id}.words`] = sea
      ? msg('islandNow.waves', { height: { decimal: sea.current.waveHeightM, digits: 1 } })
      : dayPhrase(daily);
    words[`${id}.max`] = degrees(daily.maxC);
    words[`${id}.min`] = degrees(daily.minC);
    words[`${id}.wind`] = msg('islandNow.wind', { speed: Math.round(daily.maxWindKmh) });
  });

  return {
    day,
    words,
    parts,
    zones: list.map(({ zone, daily }) => ({
      id: zone.location.id,
      sky: daily.sky,
      maxWindKmh: daily.maxWindKmh,
      windFromDegrees: daily.windFromDegrees,
    })),
  };
}
