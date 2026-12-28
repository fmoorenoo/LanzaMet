import { Lang, msg, Msg, Param } from '../core/i18n/i18n.model';
import { pagePath, zonePath } from '../core/i18n/localized-paths';
import { translate } from '../core/i18n/translate';
import { islandSummary, zoneWords } from '../core/insights/island.insight';
import { dateFromKey, dayStart, hoursOfDay, zoneAt } from '../core/insights/moment.insight';
import { buildRecommendations } from '../core/insights/recommendations.insight';
import { describeWaves } from '../core/insights/sea.insight';
import { skyPhrase } from '../core/insights/sky.insight';
import { extremesBetween } from '../core/insights/tide.insight';
import { readTomorrow } from '../core/insights/tomorrow.insight';
import { dayPhrase } from '../core/insights/week.insight';
import { fromDirection, readWind, windExtremes } from '../core/insights/wind.insight';
import { IsoDate, TideForecast, TideKind, ZoneConditions } from '../core/models';
import { addHours, atIslandHour, islandDateKey } from '../core/utils/time';

/*
 * Today's data in words, for the HTML the Worker serves (server/pages.ts):
 * what search engines and link readers find without running the app, and what
 * a visitor reads while it starts. Pure: the same rules and the same messages
 * as the screens, so what is served is what the app then draws.
 *
 *  · `texts`: by slot, for the elements that carry `lmServed`,
 *  · `descriptions`: by page address, for <meta name="description">. A search
 *    engine keeps one for days, so each says its date and speaks of the day,
 *    not of the minute.
 */

export interface ServedZone extends ZoneConditions {
  readonly tides: TideForecast | null;
}

export interface ServedToday {
  /** The island day they speak of: another day they are not to be served. */
  readonly day: IsoDate;
  readonly texts: Readonly<Record<string, string>>;
  readonly descriptions: Readonly<Record<string, string>>;
}

/** Before this hour the day is described by its midday, not by the small hours. */
const MIDDAY = 12;

const round = Math.round;
const metres = (value: number): Param => ({ decimal: value, digits: 1 });

/** "10:50 y 23:05", the times of a kind of extreme; null when the day has none. */
function timesOf(zone: ServedZone, kind: TideKind, now: Date): Param | null {
  if (!zone.tides) return null;
  const start = dayStart(islandDateKey(now));
  const times = extremesBetween(zone.tides, start, addHours(start, 24))
    .filter((e) => e.kind === kind)
    .map((e): Param => ({ time: e.time }));
  return times.length === 0 ? null : times.reduce((a, b) => msg('common.and', { a, b }));
}

function tidesOf(zone: ServedZone, now: Date): Msg | null {
  const high = timesOf(zone, 'pleamar', now);
  const low = timesOf(zone, 'bajamar', now);
  return high && low ? msg('served.tides', { high, low }) : null;
}

/** The strongest gust of the hours left today, km/h. */
function gustToday(zone: ServedZone, now: Date): number {
  const hours = hoursOfDay(zone.weather.hourly, islandDateKey(now));
  return round(Math.max(zone.weather.current.wind.gustKmh, ...hours.map((h) => h.wind.gustKmh)));
}

export function servedToday(zones: readonly ServedZone[], now: Date, lang: Lang): ServedToday {
  // A sentence that doesn't apply leaves its space behind: one is enough.
  const t = (text: Msg | null) => (text ? translate(text, lang).replace(/\s+/g, ' ').trim() : '');
  const texts: Record<string, string> = {};
  const descriptions: Record<string, string> = {};
  const day = islandDateKey(now);
  if (zones.length === 0) return { day, texts, descriptions };

  const date: Param = { date: day };
  const summary = islandSummary(zones);
  texts['island'] = t(summary);
  texts['wind'] = t(windExtremes(zones));

  const midday = atIslandHour(now, MIDDAY);
  const daySummary = now < midday ? islandSummary(zones.map((z) => zoneAt(z, midday))) : summary;

  for (const zone of zones) {
    const { id, name } = zone.location;
    const { current } = zone.weather;
    const today = zone.weather.daily[0];
    const wind = readWind(current.wind);
    const tides = tidesOf(zone, now);
    const waves = zone.sea ? describeWaves(zone.sea.current.waveHeightM) : null;
    const water = zone.sea?.current.waterTemperatureC ?? null;

    texts[`${id}.words`] = t(zoneWords(zone));
    texts[`${id}.temp`] = `${round(current.temperatureC)}°`;
    texts[`${id}.wind`] = t(msg('islandNow.wind', { speed: round(current.wind.speedKmh) }));
    texts[`${id}.now`] = t(
      msg('served.now', {
        temp: round(current.temperatureC),
        sky: skyPhrase(current.sky, current.isDaylight),
        wind: wind.level > 0 ? wind.labelFrom : wind.label,
        detail: wind.detail,
      }),
    );
    texts[`${id}.tides`] = t(tides);

    descriptions[zonePath('weather', id, lang)] = t(
      msg('served.description.weatherZone', {
        place: name,
        date,
        phrase: dayPhrase(today),
        min: today.minC,
        max: today.maxC,
        from: fromDirection(today.windFromDegrees),
        gust: gustToday(zone, now),
        sea: waves ? msg('served.sentence', { text: waves }) : '',
      }),
    );
    if (tides) {
      descriptions[zonePath('sea', id, lang)] = t(
        msg('served.description.seaZone', {
          place: name,
          date,
          tides,
          sea:
            waves && water !== null
              ? msg('served.sea', { waves, water: round(water) })
              : waves
                ? msg('served.sentence', { text: waves })
                : '',
        }),
      );
    }
  }

  const days = zones.map((z) => z.weather.daily[0]);
  const range = {
    date,
    min: Math.min(...days.map((d) => d.minC)),
    max: Math.max(...days.map((d) => d.maxC)),
    summary: daySummary ?? '',
  };
  descriptions[pagePath('today', lang)] = t(msg('served.description.today', range));
  descriptions[pagePath('zones', lang)] = t(msg('served.description.zones', range));

  const windiest = zones.reduce((a, b) =>
    b.weather.daily[0].maxWindKmh > a.weather.daily[0].maxWindKmh ? b : a,
  );
  const calmest = zones.reduce((a, b) =>
    b.weather.daily[0].maxWindKmh < a.weather.daily[0].maxWindKmh ? b : a,
  );
  descriptions[pagePath('wind', lang)] = t(
    msg('served.description.wind', {
      date,
      windiest: windiest.location.name,
      windiestKmh: round(windiest.weather.daily[0].maxWindKmh),
      calmest: calmest.location.name,
      calmestKmh: round(calmest.weather.daily[0].maxWindKmh),
      gust: Math.max(...zones.map((z) => gustToday(z, now))),
    }),
  );

  // Mar without a place opens on the app's default one: its tides, said to be its own.
  const harbour = zones[0];
  const harbourTides = tidesOf(harbour, now);
  const heights = zones.flatMap((z) => (z.sea ? [z.sea.current.waveHeightM] : []));
  if (harbourTides && heights.length > 0) {
    descriptions[pagePath('sea', lang)] = t(
      msg('served.description.sea', {
        date,
        place: harbour.location.name,
        tides: harbourTides,
        low: metres(Math.min(...heights)),
        high: metres(Math.max(...heights)),
      }),
    );
  }

  const tomorrow = readTomorrow(zones, zones[0].location, now);
  if (tomorrow) {
    const { words } = tomorrow;
    for (const [slot, text] of Object.entries(words)) texts[`tomorrow.${slot}`] = t(text);
    descriptions[pagePath('tomorrow', lang)] = t(
      msg('served.description.tomorrow', {
        weekday: { weekday: dateFromKey(tomorrow.day), style: 'long' },
        date: { date: tomorrow.day },
        lead: words['lead'] ?? '',
        wind: round(Math.max(...tomorrow.zones.map((z) => z.maxWindKmh))),
        summary: words['summary'] ?? '',
      }),
    );
  }

  const plans = buildRecommendations(zones, now).slice(0, 3);
  if (plans.length > 0) {
    descriptions[pagePath('plans', lang)] = t(
      msg('served.description.plans', {
        date,
        plans: plans.map((p): Param => p.title).reduce((a, b) => msg('served.list', { a, b })),
        summary: daySummary ?? '',
      }),
    );
  }

  return { day, texts, descriptions };
}
