import { simulateSea, simulateTides, simulateWeather } from '../mocks/sim/simulator';
import { LOCATIONS } from '../core/data/locations';
import { Lang, LANGS } from '../core/i18n/i18n.model';
import { pagePath, zonePath } from '../core/i18n/localized-paths';
import { ServedToday, servedToday, ServedZone } from './served-today';

const now = new Date('2026-12-28T09:00:00Z');
const zones: ServedZone[] = LOCATIONS.map((location) => ({
  location,
  weather: simulateWeather({ location, scenario: 'alisio', now }),
  sea: simulateSea({ location, scenario: 'alisio', now }),
  tides: simulateTides({ location, scenario: 'alisio', now }),
}));

describe("today's data written into the pages", () => {
  const today: Record<Lang, ServedToday> = {
    es: servedToday(zones, now, 'es'),
    en: servedToday(zones, now, 'en'),
  };

  it('fills every place the pages keep for it', () => {
    for (const lang of LANGS) {
      const { texts } = today[lang];
      for (const { id } of LOCATIONS) {
        for (const slot of ['words', 'temp', 'wind', 'now', 'tides']) {
          expect(texts[`${id}.${slot}`], `${lang} ${id}.${slot}`).toBeTruthy();
        }
      }
    }
    expect(today.es.texts['famara.temp']).toMatch(/^\d+°$/);
    expect(today.es.texts['famara.tides']).toMatch(/^Pleamar hacia las \d\d:\d\d/);
  });

  it('describes each page by its own address, with the date and nothing left to fill in', () => {
    for (const lang of LANGS) {
      const { descriptions } = today[lang];
      const paths = [
        ...(['today', 'tomorrow', 'zones', 'wind', 'sea', 'plans'] as const).map((p) =>
          pagePath(p, lang),
        ),
        ...LOCATIONS.flatMap((l) => [zonePath('weather', l.id, lang), zonePath('sea', l.id, lang)]),
      ];
      for (const path of paths) {
        const text = descriptions[path];
        const day = path === pagePath('tomorrow', lang) ? 29 : 28;
        expect(text, path).toContain(lang === 'es' ? `${day} de diciembre` : `${day} December`);
        expect(text, path).not.toMatch(/[{}]|undefined|NaN|null| {2}|\.\./);
      }
    }
  });

  it('leaves the general description where there are no tides to tell', () => {
    const dry = servedToday(
      zones.map((zone) => ({ ...zone, sea: null, tides: null })),
      now,
      'es',
    );
    expect(dry.descriptions['/mar/famara']).toBeUndefined();
    expect(dry.descriptions['/mar']).toBeUndefined();
    expect(dry.descriptions['/tiempo/famara']).toContain('Famara, 28 de diciembre');
    expect(dry.texts['famara.tides']).toBe('');
  });

  it('says nothing without places', () => {
    expect(servedToday([], now, 'es')).toEqual({
      day: '2026-12-28',
      texts: {},
      descriptions: {},
    });
  });
});
