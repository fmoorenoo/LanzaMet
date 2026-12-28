import { simulateSea, simulateWeather } from '../../mocks/sim/simulator';
import { LOCATIONS } from '../data/locations';
import { Msg } from '../i18n/i18n.model';
import { translate } from '../i18n/translate';
import { ZoneConditions } from '../models';
import { islandSummary, zoneHeadline, zoneWords } from './island.insight';

const now = new Date('2026-10-22T12:00:00Z');
const say = (text: Msg | null) => (text ? translate(text, 'es') : null);

interface Now {
  readonly wind: number;
  readonly gust?: number;
  readonly waves: number | null;
}

function zone(id: string, { wind, gust = wind * 1.6, waves }: Now): ZoneConditions {
  const location = LOCATIONS.find((l) => l.id === id)!;
  const weather = simulateWeather({ location, scenario: 'alisio', now });
  const point = { latitude: 29, longitude: -13.6 };
  const sea = simulateSea({ location: LOCATIONS[0], scenario: 'alisio', now });
  return {
    location,
    weather: {
      ...weather,
      current: {
        ...weather.current,
        sky: 'poco-nuboso',
        wind: { speedKmh: wind, gustKmh: gust, fromDegrees: 20 },
      },
    },
    sea:
      waves === null || !sea
        ? null
        : { ...sea, point, current: { ...sea.current, waveHeightM: waves } },
  };
}

describe('the island in one line', () => {
  it('tells the coasts apart by their waves when the wind is alike', () => {
    // 28 December 2026: 1.0 m in the south, 2.6 m in La Santa, much the same wind.
    const zones = [
      zone('puerto-del-carmen', { wind: 18, waves: 1 }),
      zone('playa-blanca', { wind: 16, waves: 1.1 }),
      zone('arrieta', { wind: 18, waves: 1.3 }),
      zone('famara', { wind: 19, waves: 2.4 }),
      zone('la-santa', { wind: 19, waves: 2.6 }),
    ];
    expect(say(islandSummary(zones))).toBe(
      'Olas de hasta 2,6 m en el norte y el oeste. El sur y el este, con el mar más tranquilo.',
    );
  });

  it('says so too when the waves are on the other side', () => {
    const zones = [
      zone('puerto-del-carmen', { wind: 18, waves: 2 }),
      zone('famara', { wind: 18, waves: 0.8 }),
    ];
    expect(say(islandSummary(zones))).toMatch(/^Olas de hasta 2,0 m en el sur y el este/);
  });

  it('calls the south sheltered only when it feels sheltered', () => {
    const north = zone('famara', { wind: 34, waves: 0.9 });
    expect(say(islandSummary([north, zone('puerto-del-carmen', { wind: 12, waves: 0.5 })]))).toBe(
      'Más viento en el norte. El sur, resguardado.',
    );
    expect(
      say(islandSummary([north, zone('puerto-del-carmen', { wind: 12, gust: 48, waves: 0.5 })])),
    ).toBe('Sopla en toda la isla, y con más fuerza en el norte.');
  });

  it('says that it blows everywhere rather than that everything is alike', () => {
    const zones = [
      zone('puerto-del-carmen', { wind: 16, gust: 52, waves: 1 }),
      zone('famara', { wind: 26, waves: 1.2 }),
    ];
    expect(say(islandSummary(zones))).toBe('Viento en toda la isla, con rachas de hasta 52 km/h.');
  });

  it('is never calm with strong gusts, and still works without the sea', () => {
    const quiet = [
      zone('puerto-del-carmen', { wind: 10, waves: null }),
      zone('famara', { wind: 12, waves: null }),
    ];
    expect(say(islandSummary(quiet))).toBe('Calma en toda la isla.');
    const gusty = [zone('puerto-del-carmen', { wind: 10, gust: 45, waves: null }), quiet[1]];
    expect(say(islandSummary(gusty))).not.toBe('Calma en toda la isla.');
    expect(islandSummary([])).toBeNull();
  });

  it('puts the gusts in a place’s few words', () => {
    expect(say(zoneHeadline(zone('puerto-del-carmen', { wind: 16, gust: 52, waves: 1 })))).toBe(
      'Rachas fuertes',
    );
    expect(say(zoneHeadline(zone('famara', { wind: 24, waves: 1 })))).toBe('Viento moderado');
  });
});

describe('a row of the island', () => {
  it('says the waves, and the gusts only when they are news', () => {
    expect(say(zoneWords(zone('famara', { wind: 18, gust: 27, waves: 2.5 })))).toBe(
      'Olas 2,5 m · mar bravo',
    );
    expect(say(zoneWords(zone('puerto-del-carmen', { wind: 15, gust: 46, waves: 1 })))).toBe(
      'Olas 1,0 m · rachas 46',
    );
  });

  it('still says something without the sea', () => {
    expect(say(zoneWords(zone('famara', { wind: 18, waves: null })))).toBeTruthy();
  });
});
