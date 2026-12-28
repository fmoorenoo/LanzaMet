import { msg, Msg } from '../i18n/i18n.model';
import { IslandArea, ZoneConditions } from '../models';
import { readSea } from './sea.insight';
import { skyPhrase } from './sky.insight';
import { feltWindKmh, readWind, windLevelFor } from './wind.insight';

/** The one thing worth knowing about a place right now, in two or three words. */
export function zoneHeadline(zone: ZoneConditions): Msg {
  const now = zone.weather.current;
  const wind = readWind(now.wind);
  const sea = zone.sea ? readSea(zone.sea.current) : null;
  if (now.sky === 'lluvia' || now.sky === 'calima') return skyPhrase(now.sky, now.isDaylight);
  if (wind.felt >= 2) return wind.gusty ? msg('wind.strongGusts') : wind.label;
  if (sea && sea.level >= 3) return sea.label;
  if (!now.isDaylight) return skyPhrase(now.sky, false);
  return msg(wind.level === 0 ? 'zone.skyCalm' : 'zone.skyBreeze', {
    sky: skyPhrase(now.sky, true),
  });
}

/**
 * What a row of the island says beside its sky, its temperature and its wind:
 * the waves, and then the gusts when they are news, or the state of the sea.
 * "Olas 1,0 m · rachas 46", "Olas 2,5 m · mar bravo".
 */
export function zoneWords(zone: ZoneConditions): Msg {
  const now = zone.weather.current;
  if (!zone.sea) return zoneHeadline(zone);
  const waves = msg('islandNow.waves', {
    height: { decimal: zone.sea.current.waveHeightM, digits: 1 },
  });
  const more =
    now.sky === 'lluvia' || now.sky === 'calima'
      ? skyPhrase(now.sky, now.isDaylight)
      : readWind(now.wind).gusty
        ? msg('islandNow.gusts', { gust: Math.round(now.wind.gustKmh) })
        : msg(`islandNow.sea.${readSea(zone.sea.current).level}`);
  return msg('islandNow.words', { waves, more });
}

const NORTHERN: readonly IslandArea[] = ['norte', 'oeste'];

/** Coasts open to the Atlantic swell: the island's two seas split here, not by area. */
const OCEAN_COASTS: ReadonlySet<string> = new Set(['N', 'NO', 'O']);

/** How much rougher one side's sea is, on average, before it is the news (m). */
const WAVE_GAP_M = 0.5;
/** Waves worth warning about on the rough side (m). */
const ROUGH_WAVES_M = 1.2;

const heights = (list: readonly ZoneConditions[]): number[] =>
  list.flatMap((z) => (z.sea ? [z.sea.current.waveHeightM] : []));

function average(values: readonly number[]): number {
  return values.length === 0 ? 0 : values.reduce((a, b) => a + b, 0) / values.length;
}

/**
 * One line that compares the island's coasts: where it blows, where it
 * doesn't and, when the wind is alike, which side has the waves. "Alike all
 * over" is only said when neither the wind nor the sea tells them apart.
 */
export function islandSummary(zones: readonly ZoneConditions[]): Msg | null {
  if (zones.length === 0) return null;
  const north = zones.filter((z) => NORTHERN.includes(z.location.area));
  const south = zones.filter((z) => !NORTHERN.includes(z.location.area));

  const wind = (list: readonly ZoneConditions[]) =>
    average(list.map((z) => feltWindKmh(z.weather.current.wind)));
  const waves = (list: readonly ZoneConditions[]) => average(heights(list));
  const maxWind = Math.max(...zones.map((z) => feltWindKmh(z.weather.current.wind)));
  const maxWaves = Math.max(0, ...heights(zones));

  if (zones.some((z) => z.weather.current.sky === 'lluvia')) {
    return msg('island.rain');
  }
  if (zones.filter((z) => z.weather.current.sky === 'calima').length > zones.length / 2) {
    return msg('island.calima');
  }
  if (maxWind <= 15 && maxWaves <= 0.8) return msg('island.calm');

  const windGap = wind(north) - wind(south);
  if (windGap >= 6) {
    // "Sheltered" is a promise: only when the south really feels no more than a breeze.
    if (windLevelFor(wind(south)) >= 2) return msg('island.northWindier');
    return msg(waves(north) >= ROUGH_WAVES_M ? 'island.northWindWaves' : 'island.northWind');
  }
  if (windGap <= -6) return msg('island.southWind');

  const ocean = zones.filter((z) => OCEAN_COASTS.has(z.location.facing));
  const lee = zones.filter((z) => !OCEAN_COASTS.has(z.location.facing));
  if (heights(ocean).length > 0 && heights(lee).length > 0) {
    const waveGap = waves(ocean) - waves(lee);
    const highest = (list: readonly ZoneConditions[]) => ({
      height: { decimal: Math.max(...heights(list)), digits: 1 },
    });
    if (waveGap >= WAVE_GAP_M && waves(ocean) >= ROUGH_WAVES_M) {
      return msg('island.oceanWaves', highest(ocean));
    }
    if (waveGap <= -WAVE_GAP_M && waves(lee) >= ROUGH_WAVES_M) {
      return msg('island.leeWaves', highest(lee));
    }
  }

  // The same everywhere, and worth saying: it blows on every coast.
  if (zones.every((z) => readWind(z.weather.current.wind).felt >= 2)) {
    return msg('island.windy', {
      gust: Math.round(Math.max(...zones.map((z) => z.weather.current.wind.gustKmh))),
    });
  }
  return msg('island.similar');
}
