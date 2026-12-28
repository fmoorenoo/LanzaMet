import { msg } from '../i18n/i18n.model';
import {
  Recommendation,
  SeaSnapshot,
  TimeWindow,
  WeatherSnapshot,
  ZoneConditions,
} from '../models';
import { clamp } from '../utils/math';
import { addHours, islandDateKey, minutesBetween, toDate } from '../utils/time';
import { describeWaves, readSea } from './sea.insight';
import { skyPhrase } from './sky.insight';
import { beachScore } from './verdict.insight';
import { feltWindKmh, readWind } from './wind.insight';

/*
 * Turns island-wide conditions into a handful of concrete suggestions. They
 * read the forecast, they don't certify anything: wording stays on what the
 * models say, and sea plans are dropped while an official coastal warning is
 * in force. The same rules could move to a backend without changing the
 * Recommendation contract.
 */

export interface RecommendationContext {
  /** An official warning for the coastal waters is in force. */
  readonly coastalWarning: boolean;
}

interface HourPoint {
  readonly time: Date;
  readonly weather: WeatherSnapshot;
  readonly sea: SeaSnapshot | null;
}

interface Window {
  readonly points: readonly HourPoint[];
  readonly total: number;
  readonly average: number;
}

function hourPoints(zone: ZoneConditions): HourPoint[] {
  return zone.weather.hourly.map((weather, i) => ({
    time: toDate(weather.time),
    weather,
    sea: zone.sea?.hourly[i] ?? null,
  }));
}

/** Daylight hours left today, or tomorrow's if today is nearly over. */
function planningHours(zone: ZoneConditions, now: Date): HourPoint[] {
  const all = hourPoints(zone);
  const today = islandDateKey(now);
  const rest = all.filter((p) => p.weather.isDaylight && islandDateKey(p.time) === today);
  if (rest.length >= 2) return rest;
  const tomorrow = islandDateKey(addHours(now, 24));
  return all.filter((p) => p.weather.isDaylight && islandDateKey(p.time) === tomorrow);
}

function bestWindow(
  points: readonly HourPoint[],
  score: (p: HourPoint) => number,
  threshold: number,
): Window | null {
  let best: Window | null = null;
  let run: HourPoint[] = [];
  let runTotal = 0;
  const close = () => {
    if (run.length > 0 && (!best || runTotal > best.total)) {
      best = { points: run, total: runTotal, average: runTotal / run.length };
    }
    run = [];
    runTotal = 0;
  };
  points.forEach((p, i) => {
    const contiguous = i === 0 || minutesBetween(points[i - 1].time, p.time) <= 60;
    if (!contiguous) close();
    const s = score(p);
    if (s >= threshold) {
      run.push(p);
      runTotal += s;
    } else {
      close();
    }
  });
  close();
  return best;
}

/** From its first hour to the end of its last one, or to `until` (the sunset) if it comes first. */
function toTimeWindow(window: Window, until: Date | null = null): TimeWindow {
  const first = window.points[0].time;
  const last = window.points[window.points.length - 1].time;
  const end = addHours(last, 1);
  return {
    from: first.toISOString(),
    to: (until && until > last && until < end ? until : end).toISOString(),
  };
}

/** The sunset of the island day `at` falls on, when the provider gives it. */
function sunsetOf(zone: ZoneConditions, at: Date): Date | null {
  const day = zone.weather.daily.find((d) => d.date === islandDateKey(at));
  return day?.sunset ? toDate(day.sunset) : null;
}

function middle<T>(items: readonly T[]): T {
  return items[Math.floor(items.length / 2)];
}

const canBathe = (z: ZoneConditions) => z.location.kind !== 'costa' && z.location.shore !== 'roca';

function walkScore(p: HourPoint): number {
  const t = p.weather.temperatureC;
  const comfort = t < 18 ? clamp(1 - (18 - t) / 5) : t <= 25 ? 1 : clamp(1 - (t - 25) / 5);
  const sun = p.weather.uvIndex <= 4 ? 1 : 0.35;
  const wind = feltWindKmh(p.weather.wind) <= 25 ? 1 : 0.5;
  return p.weather.sky === 'lluvia' ? 0 : comfort * sun * wind;
}

type WalkPart = 'morning' | 'evening';

interface Walk {
  readonly zone: ZoneConditions;
  readonly window: Window;
  readonly part: WalkPart;
}

/** How far ahead a walk is worth planning (hours). */
const WALK_AHEAD_H = 20;

/**
 * The two moments of a day for a walk, by its sun: the first three hours of
 * light, and from two hours before sunset until the dusk after it. Never the
 * whole day: "a walk from 09:00 to 23:00" is no plan.
 */
function walkParts(zone: ZoneConditions): { part: WalkPart; from: Date; to: Date }[] {
  return zone.weather.daily.flatMap((day) => {
    if (!day.sunrise || !day.sunset) return [];
    const sunrise = toDate(day.sunrise);
    const sunset = toDate(day.sunset);
    return [
      { part: 'morning' as const, from: sunrise, to: addHours(sunrise, 3) },
      { part: 'evening' as const, from: addHours(sunset, -2), to: addHours(sunset, 1) },
    ];
  });
}

/** Whole hours inside each part; the best walk is the most pleasant one, and the sooner of two alike. */
function bestWalk(zones: readonly ZoneConditions[], now: Date): Walk | null {
  let best: Walk | null = null;
  for (const zone of zones) {
    const hours = hourPoints(zone).filter((p) => {
      const ahead = minutesBetween(now, p.time);
      return ahead > -60 && ahead < WALK_AHEAD_H * 60;
    });
    for (const { part, from, to } of walkParts(zone)) {
      const inside = hours.filter((p) => p.time >= from && addHours(p.time, 1) <= to);
      const window = bestWindow(inside, walkScore, 0.8);
      if (!window) continue;
      const sooner = best !== null && window.points[0].time < best.window.points[0].time;
      const gain = best === null ? Infinity : window.total - best.window.total;
      if (gain > 0.01 || (gain > -0.01 && sooner)) best = { zone, window, part };
    }
  }
  return best;
}

export function buildRecommendations(
  zones: readonly ZoneConditions[],
  now: Date,
  context: RecommendationContext = { coastalWarning: false },
): Recommendation[] {
  if (zones.length === 0) return [];
  const recommendations: Recommendation[] = [];
  const used = new Set<string>();
  const bathing = zones.filter(canBathe);
  // "Right now" suggestions (shelter, calm water, waves) only make sense in daylight.
  const isDaytime = zones.some((z) => z.weather.current.isDaylight);

  // ── A beach worth the trip ─────────────────────────────────
  let beach: { zone: ZoneConditions; window: Window } | null = null;
  for (const zone of bathing) {
    const window = bestWindow(planningHours(zone, now), (p) => beachScore(p.weather, p.sea), 0.74);
    if (window && (!beach || window.total > beach.window.total)) beach = { zone, window };
  }
  if (beach) {
    const mid = middle(beach.window.points);
    const sky = skyPhrase(mid.weather.sky, true);
    const wind = readWind(mid.weather.wind).phrase;
    const reason = mid.sea
      ? msg('plan.beach.reasonSea', { sky, wind, sea: readSea(mid.sea).phrase })
      : msg('plan.beach.reason', { sky, wind });
    recommendations.push({
      id: 'playa',
      kind: 'playa',
      locationId: beach.zone.location.id,
      title: msg('plan.beach.title', { place: beach.zone.location.name }),
      reason: context.coastalWarning ? msg('plan.beach.warning', { reason }) : reason,
      window: toTimeWindow(beach.window, sunsetOf(beach.zone, beach.window.points[0].time)),
      score: 0.7 + 0.3 * beach.window.average,
    });
    used.add(beach.zone.location.id);
  }

  // ── Out of the wind ────────────────────────────────────────
  // Compared as the wind is felt, so a place with fierce gusts is never "out of the wind".
  const felt = (z: ZoneConditions) => feltWindKmh(z.weather.current.wind);
  const windiest = [...zones].sort((a, b) => felt(b) - felt(a))[0];
  if (isDaytime && felt(windiest) >= 22) {
    const calm = [...bathing].sort((a, b) => felt(a) - felt(b));
    const pick = calm.find((z) => !used.has(z.location.id)) ?? calm[0];
    const gap = felt(windiest) - (pick ? felt(pick) : 0);
    if (pick && gap >= 8) {
      const here = pick.weather.current.wind;
      const there = windiest.weather.current.wind;
      const isCalm = readWind(here).felt <= 1;
      // The figures that tell the two apart: their winds or, when those are alike, their gusts.
      const bySpeed = there.speedKmh - here.speedKmh >= 8;
      const reason = !bySpeed
        ? 'plan.shelter.reasonGusts'
        : isCalm
          ? 'plan.shelter.reason'
          : 'plan.shelter.reasonLess';
      recommendations.push({
        id: 'resguardo',
        kind: 'resguardo',
        locationId: pick.location.id,
        title: msg(isCalm ? 'plan.shelter.title' : 'plan.shelter.titleLess', {
          place: pick.location.name,
        }),
        reason: msg(reason, {
          from: readWind(there).from,
          here: Math.round(bySpeed ? here.speedKmh : here.gustKmh),
          there: Math.round(bySpeed ? there.speedKmh : there.gustKmh),
          windiest: windiest.location.name,
        }),
        score: 0.72 + clamp(gap / 60) * 0.2,
      });
      used.add(pick.location.id);
    }
  }

  // ── The calmest water ──────────────────────────────────────
  const withSea = bathing
    .filter((z) => z.sea)
    .sort((a, b) => (a.sea?.current.waveHeightM ?? 9) - (b.sea?.current.waveHeightM ?? 9));
  const calmSea = withSea.find((z) => !used.has(z.location.id));
  // Sea plans wait while there is an official coastal warning.
  const seaPlans = isDaytime && !context.coastalWarning;
  if (seaPlans && calmSea?.sea && calmSea.sea.current.waveHeightM <= 0.8) {
    recommendations.push({
      id: 'mar-calmo',
      kind: 'mar-calmo',
      locationId: calmSea.location.id,
      title: msg('plan.calmSea.title', { place: calmSea.location.name }),
      reason: msg('plan.calmSea.reason', {
        waves: describeWaves(calmSea.sea.current.waveHeightM),
      }),
      score: 0.7 + (0.8 - calmSea.sea.current.waveHeightM) * 0.2,
    });
    used.add(calmSea.location.id);
  }

  // ── A sunset facing the open ocean ─────────────────────────
  const sunsetZones = zones.filter((z) => ['O', 'NO', 'SO'].includes(z.location.facing));
  let sunset: { zone: ZoneConditions; at: Date; clouds: number } | null = null;
  for (const zone of sunsetZones) {
    const day = zone.weather.daily.find(
      (d) => d.sunset !== null && minutesBetween(now, d.sunset) > -15,
    );
    if (!day?.sunset) continue;
    const at = toDate(day.sunset);
    const nearest = [...zone.weather.hourly].sort(
      (a, b) => Math.abs(minutesBetween(a.time, at)) - Math.abs(minutesBetween(b.time, at)),
    )[0];
    if (!nearest || nearest.sky === 'lluvia' || nearest.cloudCover > 0.7) continue;
    if (!sunset || nearest.cloudCover < sunset.clouds) {
      sunset = { zone, at, clouds: nearest.cloudCover };
    }
  }
  if (sunset) {
    recommendations.push({
      id: 'atardecer',
      kind: 'atardecer',
      locationId: sunset.zone.location.id,
      title: msg('plan.sunset.title', { place: sunset.zone.location.name }),
      reason: msg(sunset.clouds < 0.3 ? 'plan.sunset.clear' : 'plan.sunset.clouds', {
        time: { time: sunset.at },
      }),
      window: {
        from: addHours(sunset.at, -0.75).toISOString(),
        to: addHours(sunset.at, 0.25).toISOString(),
      },
      score: 0.62 + (1 - sunset.clouds) * 0.2,
    });
  }

  // ── A walk when the sun eases off ──────────────────────────
  const promenades = zones.filter(
    (z) =>
      (z.location.kind === 'ciudad' || z.location.kind === 'pueblo') &&
      z.location.area !== 'norte' &&
      z.location.area !== 'oeste',
  );
  const walk = bestWalk(promenades, now);
  if (walk) {
    const temp = Math.round(middle(walk.window.points).weather.temperatureC);
    recommendations.push({
      id: 'paseo',
      kind: 'paseo',
      locationId: walk.zone.location.id,
      title: msg('plan.walk.title', { place: walk.zone.location.name }),
      reason: msg(`plan.walk.${walk.part}`, { temp }),
      window: toTimeWindow(walk.window),
      score: 0.6,
    });
  }

  // ── Waves, for those who ride them ─────────────────────────
  const surf = zones
    .filter((z) => z.sea && ['N', 'NO', 'O'].includes(z.location.facing))
    .filter((z) => {
      const h = z.sea?.current.waveHeightM ?? 0;
      return h >= 1.2 && h <= 3 && felt(z) < 38;
    })
    .sort((a, b) => (b.sea?.current.waveHeightM ?? 0) - (a.sea?.current.waveHeightM ?? 0))[0];
  if (seaPlans && surf?.sea) {
    recommendations.push({
      id: 'olas',
      kind: 'olas',
      locationId: surf.location.id,
      title: msg('plan.surf.title', { place: surf.location.name }),
      reason: msg('plan.surf.reason', {
        waves: describeWaves(surf.sea.current.waveHeightM),
        from: readWind(surf.weather.current.wind).from,
      }),
      score: 0.58,
    });
  }

  return recommendations.sort((a, b) => b.score - a.score);
}
