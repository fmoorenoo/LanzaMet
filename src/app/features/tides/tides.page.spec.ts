import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LANGS } from '../../core/i18n/i18n.model';
import { LIVE_DATA } from '../../core/state/live-data';
import { islandDateKey } from '../../core/utils/time';
import { provideMockDataSources } from '../../mocks/mock-data-sources';
import { servedTides } from '../../served/served-tides';
import { TidesPage } from './tides.page';

describe('TidesPage', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());

  async function render(live = true) {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideMockDataSources(),
        { provide: LIVE_DATA, useValue: live },
      ],
    });
    const fixture = TestBed.createComponent(TidesPage);
    await fixture.whenStable();
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }
  const rows = (el: HTMLElement) => [...el.querySelectorAll<HTMLElement>('.tide-row')];

  it('shows the whole month and marks today', async () => {
    const { el } = await render();
    const today = islandDateKey(new Date());
    const [year, month] = today.split('-').map(Number);
    expect(rows(el)).toHaveLength(new Date(Date.UTC(year, month, 0)).getUTCDate());
    expect(el.querySelector('[aria-current="date"]')?.getAttribute('data-date')).toBe(today);
    expect(el.querySelector('#tides-today')?.textContent).toMatch(/Hoy, .*Pleamar hacia/s);
    expect(el.querySelector('[data-served]')).toBeNull();
  });

  it('moves on to another month and back, never before this one', async () => {
    const { fixture, el } = await render();
    const button = (id: string) => el.querySelector<HTMLButtonElement>(`#${id}`)!;
    const name = () => el.querySelector('.month-name')!.textContent;
    const start = name();
    expect(button('previous-month').disabled).toBe(true);
    button('next-month').click();
    await fixture.whenStable();
    expect(name()).not.toBe(start);
    expect(el.querySelector('[aria-current="date"]')).toBeNull();
    button('previous-month').click();
    await fixture.whenStable();
    expect(name()).toBe(start);
    button('next-month').click();
    button('today-tides').click();
    await fixture.whenStable();
    expect(name()).toBe(start);
  });

  it('is prerendered with a place for every word the Worker writes, and no other', async () => {
    const { el } = await render(false);
    expect(rows(el)).toHaveLength(31);
    expect(el.querySelector('.is-today')).toBeNull();
    const places = [...el.querySelectorAll('[data-served]')]
      .map((e) => e.getAttribute('data-served')!)
      .sort();
    for (const lang of LANGS) {
      const { texts } = servedTides('famara', new Date('2027-02-10T12:00:00Z'), lang);
      expect(Object.keys(texts).sort()).toEqual(places);
      // February has no 29th: its row is emptied, whatever month the site was built in.
      expect(texts['tides.d28']).not.toBe('');
      expect(texts['tides.d29']).toBe('');
      expect(Object.values(texts).join(' ')).not.toMatch(/[{}]|undefined|NaN/);
    }
  });

  it('describes the page with its month and today’s tides', () => {
    const { descriptions } = servedTides('famara', new Date('2026-12-28T09:00:00Z'), 'es');
    expect(descriptions['/mareas/famara']).toMatch(
      /^Tabla de mareas de Famara, diciembre de 2026\. Hoy, 28 de diciembre\. Pleamar hacia/,
    );
    const hub = servedTides(null, new Date('2026-12-28T09:00:00Z'), 'en');
    expect(hub.descriptions['/en/tides']).toContain('(Times for Puerto del Carmen.)');
  });
});
