import { DOCUMENT } from '@angular/common';
import {
  afterNextRender,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  linkedSignal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { msg } from '../../core/i18n/i18n.model';
import { I18n } from '../../core/i18n/i18n.store';
import { pagePath, zonePath } from '../../core/i18n/localized-paths';
import { TranslatePipe } from '../../core/i18n/t.pipe';
import {
  addMonths,
  bestLows,
  bestLowWords,
  monthOf,
  tideRows,
  tideTable,
  todayLine,
} from '../../core/insights/tide-table.insight';
import { ClockStore } from '../../core/state/clock.store';
import { LIVE_DATA } from '../../core/state/live-data';
import { LocationsStore } from '../../core/state/locations.store';
import { ZoneNavigation } from '../../core/state/zone-navigation';
import { islandDateKey } from '../../core/utils/time';
import { UiStore } from '../../layout/ui.store';
import { DataCredit } from '../../shared/ui/data-credit/data-credit';
import { Icon } from '../../shared/ui/icon/icon';

/** How far ahead the table goes: the constants hold for years, a year is what people plan. */
const MONTHS_AHEAD = 11;
const LONGEST_MONTH = 31;

/**
 * A place's tides for a whole month (/mareas/:zona), worked out from the Sun
 * and the Moon: it asks nothing of any server and works offline. Mar keeps
 * the tide of the moment, read from the forecast.
 *
 * The page is prerendered with a row for every possible day and each cell
 * named in `data-served`: the Worker writes the current month into them
 * (server/pages.ts), whenever the site was built.
 */
@Component({
  selector: 'lm-tides-page',
  imports: [RouterLink, Icon, DataCredit, TranslatePipe],
  templateUrl: './tides.page.html',
  styleUrl: './tides.page.scss',
  host: { id: 'tides-page', class: 'page tides-page' },
})
export class TidesPage {
  protected readonly ui = inject(UiStore);
  protected readonly locations = inject(LocationsStore);
  private readonly zones = inject(ZoneNavigation);
  private readonly clock = inject(ClockStore);
  private readonly i18n = inject(I18n);
  private readonly injector = inject(Injector);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly window = inject(DOCUMENT).defaultView;
  /** Written at build time: cells carry their names, and no day is today. */
  protected readonly prerendered = !inject(LIVE_DATA);

  protected readonly location = this.locations.selected;
  protected readonly heading = computed(() => {
    const zone = this.zones.routeZone();
    return zone ? msg('seo.heading.tidesZone', { place: zone.name }) : msg('seo.heading.tides');
  });

  protected readonly today = computed(() => islandDateKey(this.clock.now()));
  private readonly thisMonth = computed(() => monthOf(this.today()));
  /** The month on screen; it goes back to the current one when that changes. */
  protected readonly month = linkedSignal(() => this.thisMonth());
  protected readonly monthName = computed(() =>
    msg('tides.month', { month: { month: this.month() } }),
  );
  protected readonly canGoBack = computed(() => this.month() > this.thisMonth());
  protected readonly canGoOn = computed(
    () => this.month() < addMonths(this.thisMonth(), MONTHS_AHEAD),
  );

  private readonly place = computed(() => this.location()?.id ?? '');
  private readonly days = computed(() => tideTable(this.place(), this.month()) ?? []);
  protected readonly best = computed(() => bestLows(this.days()).map(bestLowWords));

  /** Today's tides under the title, whichever month is on screen. */
  protected readonly lead = computed(() =>
    todayLine(tideTable(this.place(), this.thisMonth()) ?? [], this.today()),
  );

  /** Always two highs and two lows a row, so the cells line up (and can be filled in). */
  protected readonly rows = computed(() => {
    const rows = tideRows(this.days()).map((row, i) => ({ ...row, n: i + 1 }));
    const spare = this.prerendered ? LONGEST_MONTH - rows.length : 0;
    return [
      ...rows,
      ...Array.from({ length: spare }, (_, i) => ({
        n: rows.length + i + 1,
        date: '',
        label: null,
        highs: [],
        lows: [],
        size: null,
        moon: null,
      })),
    ];
  });
  protected readonly pair = [0, 1] as const;

  /** The same table for every other place. */
  protected readonly others = computed(() =>
    this.locations.all().map((l) => ({
      id: l.id,
      name: l.name,
      path: zonePath('tides', l.id, this.i18n.lang()),
      isHere: l.id === this.location()?.id,
    })),
  );
  /** This place's sea now: the curve, the waves and the water. */
  protected readonly seaPath = computed(() => {
    const zone = this.zones.routeZone();
    return zone ? zonePath('sea', zone.id, this.i18n.lang()) : pagePath('sea', this.i18n.lang());
  });

  /** A cell's name for the Worker; only prerendered pages carry them. */
  protected slot(name: string): string | null {
    return this.prerendered ? `tides.${name}` : null;
  }

  protected step(months: number): void {
    this.month.update((month) => addMonths(month, months));
  }

  /** Today's row, from any month: late in the month it is far down on a phone. */
  protected goToToday(): void {
    this.month.set(this.thisMonth());
    afterNextRender(
      () => {
        const calm = this.window?.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        this.element
          .querySelector('.is-today')
          ?.scrollIntoView?.({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
      },
      { injector: this.injector },
    );
  }

  protected print(): void {
    this.window?.print();
  }
}
