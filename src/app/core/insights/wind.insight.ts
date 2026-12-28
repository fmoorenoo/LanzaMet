import { msg, Msg } from '../i18n/i18n.model';
import { CardinalDirection, WeatherSnapshot, Wind, ZoneConditions } from '../models';
import { clamp } from '../utils/math';

export const DIRECTION_DEGREES: Readonly<Record<CardinalDirection, number>> = {
  N: 0,
  NE: 45,
  E: 90,
  SE: 135,
  S: 180,
  SO: 225,
  O: 270,
  NO: 315,
};

const ORDER: readonly CardinalDirection[] = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'];

export function toCardinal(degrees: number): CardinalDirection {
  return ORDER[Math.round((((degrees % 360) + 360) % 360) / 45) % 8];
}

/** "del nordeste" */
export function fromDirection(degrees: number): Msg {
  return msg('wind.from', { dir: msg(`dir.${toCardinal(degrees)}`) });
}

export type WindLevel = 0 | 1 | 2 | 3 | 4;

export interface WindReading {
  readonly level: WindLevel;
  /**
   * The level as it is felt, gusts included: what every decision reads (is it
   * a beach day, which coast is sheltered). `level` stays the measured speed's,
   * as the scale and the gauges show it.
   */
  readonly felt: WindLevel;
  /** The gusts are news: much stronger than the wind's own level says. */
  readonly gusty: boolean;
  /** "Viento flojo" */
  readonly label: Msg;
  /** The level alone, for a scale: "Flojo" */
  readonly scale: Msg;
  /** For sentences: "brisa suave", "brisa suave con rachas fuertes" */
  readonly phrase: Msg;
  /** "del nordeste" */
  readonly from: Msg;
  /** "Viento flojo del nordeste": beside the figures, which already give the gusts. */
  readonly labelFrom: Msg;
  /** The same for sentences with no figures: "Viento flojo del nordeste con rachas fuertes" */
  readonly said: Msg;
  readonly direction: CardinalDirection;
  /** The north-easterly trade wind that shapes Lanzarote's weather. */
  readonly isTradeWind: boolean;
  /** "14 km/h, rachas de 25" */
  readonly detail: Msg;
  /** 0–1, drives how fast things drift in the scene. */
  readonly strength: number;
}

/**
 * Upper speed (km/h, exclusive) of each level: the Beaufort scale (WMO), its
 * forces grouped the way people feel them on a beach.
 *
 * | Level | Name       | km/h  | Beaufort | On the shore                          |
 * |-------|------------|-------|----------|---------------------------------------|
 * | 0     | Calma      | < 6   | 0–1      | Smoke rises, flags hang               |
 * | 1     | Flojo      | 6–19  | 2–3      | Felt on the face, flags stir          |
 * | 2     | Moderado   | 20–28 | 4        | Dry sand and loose paper lift         |
 * | 3     | Fuerte     | 29–49 | 5–6      | Sand stings, umbrellas hard to hold   |
 * | 4     | Muy fuerte | ≥ 50  | 7+       | Hard to walk against                  |
 */
export const WIND_LEVEL_MAX: readonly number[] = [6, 20, 29, 50, Infinity];

/**
 * A gust counts as the steady wind that is just as uncomfortable: the gust
 * over 1.85, the "gust equivalent mean" of the Lawson criteria for wind
 * comfort. In Lanzarote the forecast's gusts are usually 1.6 to 1.9 times the
 * wind (checked over two months, 2026-12-28), so an ordinary day reads the
 * same and only a gusty one moves up: 16 km/h with gusts of 52 is felt as 28.
 */
const GUST_FACTOR = 1.85;

/** From this gust on (km/h, Beaufort 6) a light or moderate wind is said with its gusts. */
const STRONG_GUST_KMH = 40;

/** The wind as it is felt, km/h: its speed, or its gusts when they weigh more. */
export function feltWindKmh(wind: Wind): number {
  return Math.max(wind.speedKmh, wind.gustKmh / GUST_FACTOR);
}

export function windLevelFor(speedKmh: number): WindLevel {
  const index = WIND_LEVEL_MAX.findIndex((max) => speedKmh < max);
  return (index === -1 ? 4 : index) as WindLevel;
}

/** Above this the scale is full: the speed at which bars and gauges stop growing. */
export const WIND_SCALE_TOP_KMH = 60;

/** 0–1, how far up the scale a speed is, for bars and gauges (linear to WIND_SCALE_TOP_KMH). */
export function windShare(speedKmh: number): number {
  return clamp(speedKmh / WIND_SCALE_TOP_KMH);
}

/** Linear between (km/h, value) anchors, held flat past either end. */
function along(stops: readonly (readonly [number, number])[], speedKmh: number): number {
  const s = Math.max(0, speedKmh);
  const last = stops[stops.length - 1];
  if (s >= last[0]) return last[1];
  const i = stops.findIndex(([kmh]) => kmh > s) - 1;
  const [k0, v0] = stops[i];
  const [k1, v1] = stops[i + 1];
  return v0 + ((v1 - v0) * (s - k0)) / (k1 - k0);
}

/**
 * The colour of a speed, as an OKLCH hue: green while the wind is light,
 * yellow and orange as it turns moderate, red when it is strong, and on
 * through magenta to violet at the top of the scale. Anchored to the levels
 * above (km/h → hue), eased in between, so 18 and 22 km/h look close while
 * 12 and 35 look far apart. Past red the hue goes below 0 (−55 is violet,
 * the same angle as 305), so the scale only ever falls.
 */
const WIND_HUES: readonly (readonly [number, number])[] = [
  [0, 150],
  [10, 142],
  [20, 100],
  [29, 66],
  [38, 40],
  [46, 26],
  [60, -55],
];

export function windHue(speedKmh: number): number {
  return Math.round(along(WIND_HUES, speedKmh));
}

/**
 * How much of that colour shows, 0–1: a calm is almost white (a trace of
 * green), and the colour comes in fully by a light breeze. Multiplies the
 * chroma of the tint and the ink (`--wind-tint`).
 */
const WIND_TINTS: readonly (readonly [number, number])[] = [
  [0, 0.1],
  [9, 1],
];

export function windTint(speedKmh: number): number {
  return Math.round(along(WIND_TINTS, speedKmh) * 100) / 100;
}

/**
 * Where a speed sits on the five-step scale, 0–5: whole steps for the levels
 * passed, plus how far into the current one. Gauges fill by this, so each
 * segment is one level and its fill is the speed within it.
 */
export function windSteps(speedKmh: number): number {
  const index = WIND_LEVEL_MAX.findIndex((max) => speedKmh < max);
  const level = index === -1 ? 4 : index;
  const from = level === 0 ? 0 : WIND_LEVEL_MAX[level - 1];
  const to = level === 4 ? WIND_SCALE_TOP_KMH + 10 : WIND_LEVEL_MAX[level];
  return level + clamp((speedKmh - from) / (to - from));
}

export function readWind(wind: Wind): WindReading {
  const level = windLevelFor(wind.speedKmh);
  const felt = windLevelFor(feltWindKmh(wind));
  const gusty = level <= 2 && (wind.gustKmh >= STRONG_GUST_KMH || (felt >= 2 && felt > level));
  const direction = toCardinal(wind.fromDegrees);
  const label = msg(`wind.level.${level}.label`);
  const from = fromDirection(wind.fromDegrees);
  const labelFrom = msg('wind.labelFrom', { label, from });
  // "Barely any wind with strong gusts" would contradict itself: a breeze, then.
  const phrase = msg(`wind.level.${gusty && level === 0 ? 1 : level}.phrase`);
  return {
    level,
    felt,
    gusty,
    label,
    scale: msg(`wind.scale.${level}`),
    phrase: gusty ? msg('wind.withGusts', { wind: phrase }) : phrase,
    from,
    labelFrom,
    said: gusty ? msg('wind.withGusts', { wind: labelFrom }) : labelFrom,
    direction,
    isTradeWind: (direction === 'N' || direction === 'NE') && wind.speedKmh >= 15,
    detail:
      wind.gustKmh >= wind.speedKmh + 6
        ? msg('wind.detailGusts', { speed: wind.speedKmh, gust: wind.gustKmh })
        : msg('wind.detail', { speed: wind.speedKmh }),
    strength: clamp(wind.speedKmh / 50),
  };
}

/** "Right now it blows least in … and most in …"; null while there is nothing to compare. */
export function windExtremes(zones: readonly ZoneConditions[]): Msg | null {
  const speeds = zones
    .map((z) => ({ name: z.location.name, speed: Math.round(z.weather.current.wind.speedKmh) }))
    .sort((a, b) => a.speed - b.speed || a.name.localeCompare(b.name));
  if (speeds.length < 2) return null;
  const calm = speeds[0];
  const windy = speeds[speeds.length - 1];
  if (calm.speed === windy.speed) return null;
  return msg('windPage.now', {
    calm: calm.name,
    calmKmh: calm.speed,
    windy: windy.name,
    windyKmh: windy.speed,
  });
}

export type Trend = 'sube' | 'baja' | 'estable';

/** Compares the next few hours with now, as the wind is felt. */
export function windTrend(now: WeatherSnapshot, upcoming: readonly WeatherSnapshot[]): Trend {
  const speed = feltWindKmh(now.wind);
  const ahead = upcoming.slice(1, 6).map((h) => feltWindKmh(h.wind));
  if (ahead.length === 0) return 'estable';
  const max = Math.max(...ahead);
  const min = Math.min(...ahead);
  if (max >= speed + 7 && max >= 20) return 'sube';
  if (min <= speed - 7) return 'baja';
  return 'estable';
}
