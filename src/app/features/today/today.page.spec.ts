import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideMockDataSources } from '../../mocks/mock-data-sources';
import { TodayPage } from './today.page';

describe('TodayPage', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());

  async function render(saved: string | null) {
    if (saved) localStorage.setItem('lm.selected', JSON.stringify(saved));
    TestBed.configureTestingModule({ providers: [provideRouter([]), provideMockDataSources()] });
    const fixture = TestBed.createComponent(TodayPage);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  /** The island comes before the place's own scene in the page's order. */
  function islandOpens(el: HTMLElement): boolean {
    const island = el.querySelector('lm-island-now')!;
    const hero = el.querySelector('lm-today-hero')!;
    return !!(island.compareDocumentPosition(hero) & Node.DOCUMENT_POSITION_FOLLOWING);
  }

  it('opens with the whole island for a visitor who has chosen no place', async () => {
    const el = await render(null);
    expect(islandOpens(el)).toBe(true);
    expect([...el.querySelectorAll('h1')].map((h) => h.textContent)).toEqual([
      'El tiempo en Lanzarote hoy',
    ]);
    const places = [...el.querySelectorAll<HTMLAnchorElement>('.island-place')];
    expect(places).toHaveLength(9);
    expect(places[0].getAttribute('href')).toBe('/tiempo/puerto-del-carmen');
    expect(places[0].textContent).toMatch(/\d+°.*viento de.*\d+ km\/h/s);
    expect(el.querySelector('.is-here')).toBeNull();
  });

  it('opens with the visitor’s own place when there is one, and the island after it', async () => {
    const el = await render('famara');
    expect(islandOpens(el)).toBe(false);
    expect(el.querySelectorAll('h1')).toHaveLength(1);
    expect(el.querySelector('#island-now-title')?.tagName).toBe('H2');
    expect(el.querySelector('.is-here')?.getAttribute('data-location-id')).toBe('famara');
  });
});
