import { simulateSea, simulateWeather } from '../../mocks/sim/simulator';
import { LOCATIONS } from '../data/locations';
import { translate } from '../i18n/translate';
import { WeatherSnapshot, ZoneConditions } from '../models';
import { islandDateKey, toDate } from '../utils/time';
import { buildRecommendations } from './recommendations.insight';

/** 28 December 2026, 08:20 in the island (UTC+0). */
const now = new Date('2026-12-28T08:20:00Z');

/** A mild, sunny place with the wind given at every hour of the week. */
function zone(id: string, speedKmh: number, gustKmh: number): ZoneConditions {
  const location = LOCATIONS.find((l) => l.id === id)!;
  const weather = simulateWeather({ location, scenario: 'calma', now });
  const settled = (step: WeatherSnapshot): WeatherSnapshot => ({
    ...step,
    temperatureC: 21,
    sky: 'despejado',
    cloudCover: 0.1,
    uvIndex: Math.min(step.uvIndex, 4),
    wind: { speedKmh, gustKmh, fromDegrees: 20 },
  });
  return {
    location,
    weather: { ...weather, current: settled(weather.current), hourly: weather.hourly.map(settled) },
    sea: simulateSea({ location, scenario: 'calma', now }),
  };
}

const plan = (zones: readonly ZoneConditions[], kind: string) =>
  buildRecommendations(zones, now).find((r) => r.kind === kind);

const hoursOf = (window: { from: string; to: string } | undefined) =>
  window ? (Date.parse(window.to) - Date.parse(window.from)) / 3_600_000 : NaN;

describe('plans and the gusts', () => {
  it('sends nobody to a beach with gusts of 55 km/h, however light the wind', () => {
    expect(plan([zone('puerto-del-carmen', 16, 55)], 'playa')).toBeUndefined();
    expect(plan([zone('puerto-del-carmen', 14, 22)], 'playa')).toBeDefined();
  });

  it('prefers the beach with fewer gusts at the same wind', () => {
    const zones = [zone('puerto-del-carmen', 15, 42), zone('playa-blanca', 15, 22)];
    expect(plan(zones, 'playa')?.locationId).toBe('playa-blanca');
  });

  it('never calls a gusty place out of the wind, and gives the figures that tell', () => {
    const zones = [
      zone('puerto-del-carmen', 16, 58),
      // One of the two calm places is the beach plan; the other, the shelter.
      zone('playa-blanca', 17, 26),
      zone('arrecife', 17, 26),
      zone('famara', 22, 34),
    ];
    const shelter = plan(zones, 'resguardo');
    expect(shelter?.locationId).toBe('arrecife');
    expect(translate(shelter!.reason, 'es')).toBe(
      'Rachas de 26 km/h, frente a las de 58 en Puerto del Carmen.',
    );
  });

  it('says less wind, not no wind, where it still blows', () => {
    const zones = [zone('playa-blanca', 22, 34), zone('arrecife', 22, 34), zone('famara', 40, 60)];
    const shelter = plan(zones, 'resguardo');
    expect(translate(shelter!.title, 'es')).toBe('Menos viento en Arrecife');
    expect(translate(shelter!.reason, 'es')).toBe(
      'El viento del norte llega con menos fuerza: 22 km/h, frente a 40 en Famara.',
    );
  });
});

describe('plans and their hours', () => {
  it('ends a beach day at sunset at the latest', () => {
    const zones = [zone('puerto-del-carmen', 10, 16)];
    const beach = plan(zones, 'playa');
    const day = zones[0].weather.daily.find(
      (d) => d.date === islandDateKey(toDate(beach!.window!.from)),
    );
    expect(Date.parse(beach!.window!.to)).toBeLessThanOrEqual(Date.parse(day!.sunset!));
  });

  it('plans a walk of a few hours, by the morning or the evening light', () => {
    const zones = [zone('playa-blanca', 12, 20)];
    const walk = plan(zones, 'paseo');
    expect(hoursOf(walk?.window)).toBeGreaterThanOrEqual(1);
    expect(hoursOf(walk?.window)).toBeLessThanOrEqual(3);
    const from = toDate(walk!.window!.from);
    const day = zones[0].weather.daily.find((d) => d.date === islandDateKey(from))!;
    const solarNoon = (Date.parse(day.sunrise!) + Date.parse(day.sunset!)) / 2;
    expect(walk!.reason.key).toBe(
      from.getTime() < solarNoon ? 'plan.walk.morning' : 'plan.walk.evening',
    );
  });

  it('walks in the evening when the morning is windy', () => {
    const calm = zone('playa-blanca', 12, 20);
    const windyMorning: ZoneConditions = {
      ...calm,
      weather: {
        ...calm.weather,
        hourly: calm.weather.hourly.map((h) =>
          Date.parse(h.time) < Date.parse('2026-12-28T14:00:00Z')
            ? { ...h, wind: { speedKmh: 20, gustKmh: 60, fromDegrees: 20 } }
            : h,
        ),
      },
    };
    const walk = plan([windyMorning], 'paseo');
    expect(walk?.reason.key).toBe('plan.walk.evening');
    expect(walk!.window!.from.slice(0, 10)).toBe('2026-12-28');
  });
});
