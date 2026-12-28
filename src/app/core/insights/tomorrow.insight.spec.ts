import { LOCATIONS } from '../data/locations';
import { translate } from '../i18n/translate';
import { DailyForecast, ZoneConditions } from '../models';
import { simulateSea, simulateWeather } from '../../mocks/sim/simulator';
import { readTomorrow } from './tomorrow.insight';

const now = new Date('2026-12-28T09:00:00Z');
const zonesAt = (at: Date): ZoneConditions[] =>
  LOCATIONS.map((location) => ({
    location,
    weather: simulateWeather({ location, scenario: 'alisio', now: at }),
    sea: simulateSea({ location, scenario: 'alisio', now: at }),
  }));
const zones = zonesAt(now);
const read = (list: readonly ZoneConditions[], at = now) => readTomorrow(list, LOCATIONS[0], at)!;
const say = (list: readonly ZoneConditions[], slot: string, at = now) => {
  const words = read(list, at).words[slot];
  return words ? translate(words, 'es') : null;
};
/** The same island with a day's figures changed (0 today, 1 tomorrow). */
const withDay = (
  list: readonly ZoneConditions[],
  index: number,
  change: Partial<DailyForecast>,
): ZoneConditions[] =>
  list.map((z) => ({
    ...z,
    weather: {
      ...z.weather,
      daily: z.weather.daily.map((d, i) => (i === index ? { ...d, ...change } : d)),
    },
  }));

describe('tomorrow on the island', () => {
  it('is the next island day, also around midnight and at the end of the year', () => {
    expect(read(zones).day).toBe('2026-12-29');
    expect(say(zones, 'date')).toBe('Martes, 29 de diciembre');
    for (const [at, day] of [
      ['2026-12-31T23:59:00Z', '2027-01-01'],
      // Summer time: 23:30 UTC is already half past midnight in the island.
      ['2026-07-10T23:30:00Z', '2026-07-12'],
      // The night the clocks go back, a day of 25 hours.
      ['2026-10-24T23:30:00Z', '2026-10-26'],
    ]) {
      expect(read(zonesAt(new Date(at)), new Date(at)).day).toBe(day);
    }
  });

  it('spans the coolest and the warmest place, and compares with today', () => {
    const tomorrow = zones.map((z) => z.weather.daily[1]);
    const min = Math.min(...tomorrow.map((d) => d.minC));
    const max = Math.max(...tomorrow.map((d) => d.maxC));
    expect(say(zones, 'temp')).toBe(`${Math.round(min)}–${Math.round(max)}°`);
    expect(say(zones, 'temp.today')).toMatch(/^Hoy: \d+–\d+°$/);
    expect(say(zones, 'waves')).toMatch(/^\d,\d–\d,\d m$/);
  });

  it('says what changes, and nothing when nothing does', () => {
    const calm = { sky: 'despejado', maxWindKmh: 10, maxC: 21, minC: 17 } as const;
    expect(say(withDay(withDay(zones, 0, calm), 1, calm), 'change')).toBeNull();
    const wet = withDay(zones, 1, { sky: 'lluvia', precipitationChance: 0.8 });
    expect(say(wet, 'change')).toBe('Llega la lluvia');
    expect(say(wet, 'rain')).toBe('Hasta 80 %');
    expect(say(withDay(zones, 1, { precipitationChance: 0 }), 'rain')).toBe('0 %');
  });

  it('has every part of the day and every place', () => {
    const view = read(zones);
    expect(view.parts).toHaveLength(3);
    expect(view.zones.map((z) => z.id)).toEqual(LOCATIONS.map((l) => l.id));
    for (const slot of ['part0', 'part1', 'part2'].flatMap((p) => [
      `${p}.sky`,
      `${p}.temp`,
      `${p}.wind`,
    ])) {
      expect(say(zones, slot), slot).toBeTruthy();
    }
  });

  it('averages winds either side of north as north, not as south', () => {
    const across = zones.map((z, i) => ({
      ...z,
      weather: {
        ...z.weather,
        hourly: z.weather.hourly.map((h) => ({
          ...h,
          wind: { speedKmh: 24, gustKmh: 30, fromDegrees: i % 2 === 0 ? 350 : 10 },
        })),
      },
    }));
    expect(say(across, 'part0.wind')).toBe('Viento moderado del norte, 24 km/h');
  });

  it('admits it when there is no sea forecast, or none for tomorrow', () => {
    expect(
      say(
        zones.map((z) => ({ ...z, sea: null })),
        'waves',
      ),
    ).toBe('Sin datos');
    const short = zones.map((z) => ({
      ...z,
      weather: { ...z.weather, daily: z.weather.daily.slice(0, 1) },
    }));
    expect(readTomorrow(short, LOCATIONS[0], now)).toBeNull();
    expect(readTomorrow([], LOCATIONS[0], now)).toBeNull();
  });
});
