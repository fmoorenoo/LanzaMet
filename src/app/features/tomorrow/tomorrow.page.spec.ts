import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LOCATIONS } from '../../core/data/locations';
import { LANGS } from '../../core/i18n/i18n.model';
import { DayStore } from '../../core/state/day.store';
import { LIVE_DATA } from '../../core/state/live-data';
import { simulateSea, simulateTides, simulateWeather } from '../../mocks/sim/simulator';
import { provideMockDataSources } from '../../mocks/mock-data-sources';
import { servedToday } from '../../served/served-today';
import { TomorrowPage } from './tomorrow.page';

describe('TomorrowPage', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());

  async function render(live = true) {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: '**', children: [] }]),
        provideMockDataSources(),
        { provide: LIVE_DATA, useValue: live },
      ],
    });
    const fixture = TestBed.createComponent(TomorrowPage);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    if (live) await vi.waitUntil(() => el.classList.contains('is-known'), 5000);
    await fixture.whenStable();
    return { fixture, el };
  }

  it('answers for the whole island without a place chosen', async () => {
    const { el } = await render();
    expect(el.querySelector('h1')?.textContent).toBe('El tiempo mañana en Lanzarote');
    expect(el.querySelector('#tomorrow-lead')?.textContent).toMatch(/de \d+ a \d+ °C\.$/);
    expect(el.querySelectorAll('.part')).toHaveLength(3);
    expect(el.querySelectorAll('.place')).toHaveLength(LOCATIONS.length);
    expect(el.textContent).not.toMatch(/[{}]|undefined|NaN/);
  });

  it("opens a place on tomorrow, not on today's hours", async () => {
    const { el } = await render();
    const days = TestBed.inject(DayStore);
    expect(days.isToday()).toBe(true);
    const link = el.querySelector<HTMLAnchorElement>('.place[data-location-id="famara"]')!;
    expect(link.getAttribute('href')).toBe('/tiempo/famara');
    link.click();
    expect(days.kind()).toBe('tomorrow');
  });

  it('is prerendered with a place for every word the Worker writes', async () => {
    const { el } = await render(false);
    const places = [...el.querySelectorAll('[data-served]')]
      .map((e) => e.getAttribute('data-served')!)
      .sort();
    const now = new Date('2026-12-28T09:00:00Z');
    const zones = LOCATIONS.map((location) => ({
      location,
      weather: simulateWeather({ location, scenario: 'alisio', now }),
      sea: simulateSea({ location, scenario: 'alisio', now }),
      tides: simulateTides({ location, scenario: 'alisio', now }),
    }));
    for (const lang of LANGS) {
      const { texts } = servedToday(zones, now, lang);
      const written = Object.keys(texts).filter((slot) => slot.startsWith('tomorrow.'));
      expect(written.sort()).toEqual(places);
    }
  });
});
