import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MessageKey } from '../../core/i18n/i18n.model';
import { I18n } from '../../core/i18n/i18n.store';
import { zonePath } from '../../core/i18n/localized-paths';
import { PathPipe } from '../../core/i18n/path.pipe';
import { TranslatePipe } from '../../core/i18n/t.pipe';
import { translate } from '../../core/i18n/translate';
import { dayMoment, dayStart, zoneAt } from '../../core/insights/moment.insight';
import { buildRecommendations } from '../../core/insights/recommendations.insight';
import { readTomorrow } from '../../core/insights/tomorrow.insight';
import { windHue, windTint } from '../../core/insights/wind.insight';
import { Served } from '../../core/served/served';
import { ClockStore } from '../../core/state/clock.store';
import { DayStore } from '../../core/state/day.store';
import { IslandStore } from '../../core/state/island.store';
import { LocationsStore } from '../../core/state/locations.store';
import { OfficialStore } from '../../core/state/official.store';
import { islandDayStart, toDate } from '../../core/utils/time';
import { PlanItem } from '../../shared/plans/plan-item';
import { DataCredit } from '../../shared/ui/data-credit/data-credit';
import { Icon } from '../../shared/ui/icon/icon';
import { IconName } from '../../shared/ui/icon/icons';
import { SkyGlyph } from '../../shared/ui/sky-glyph/sky-glyph';
import { StatusMessage } from '../../shared/ui/status-message/status-message';
import { WarningBanner } from '../../shared/ui/warning-banner/warning-banner';

/** What is compared with today. */
const FACTS: readonly { id: string; label: MessageKey; icon: IconName }[] = [
  { id: 'temp', label: 'tomorrow.fact.temp', icon: 'thermometer' },
  { id: 'wind', label: 'tomorrow.fact.wind', icon: 'wind' },
  { id: 'waves', label: 'tomorrow.fact.waves', icon: 'waves' },
  { id: 'rain', label: 'tomorrow.fact.rain', icon: 'drop' },
];

const PARTS: readonly MessageKey[] = ['tomorrow.part.0', 'tomorrow.part.1', 'tomorrow.part.2'];

/**
 * Tomorrow on the whole island (/manana): the answer in a sentence, what
 * changes from today, the day by parts, its nine places and where to go.
 * Nobody has to choose a place first; choosing one opens its own tomorrow,
 * hour by hour.
 *
 * Its words all come from `readTomorrow`, and each has a named place: the
 * Worker fills in the same ones, so the page looks alike before and after
 * the forecast arrives.
 */
@Component({
  selector: 'lm-tomorrow-page',
  imports: [
    RouterLink,
    DataCredit,
    Icon,
    PlanItem,
    Served,
    SkyGlyph,
    StatusMessage,
    WarningBanner,
    PathPipe,
    TranslatePipe,
  ],
  templateUrl: './tomorrow.page.html',
  styleUrl: './tomorrow.page.scss',
  host: {
    id: 'tomorrow-page',
    class: 'page tomorrow-page',
    '[class.is-known]': 'view() !== null',
  },
})
export class TomorrowPage {
  protected readonly island = inject(IslandStore);
  private readonly locations = inject(LocationsStore);
  private readonly official = inject(OfficialStore);
  private readonly clock = inject(ClockStore);
  private readonly days = inject(DayStore);
  private readonly i18n = inject(I18n);

  protected readonly facts = FACTS;
  protected readonly parts = PARTS;

  protected readonly view = computed(() => {
    const zones = this.island.zones().data;
    const place = this.locations.selected() ?? this.locations.all().at(0);
    return zones && place ? readTomorrow(zones, place, this.clock.now()) : null;
  });

  /** The page's texts by their place in it; none until the forecast is here. */
  private readonly texts = computed(() => {
    const lang = this.i18n.lang();
    return new Map(
      Object.entries(this.view()?.words ?? {}).map(([slot, words]) => [
        slot,
        words ? translate(words, lang) : '',
      ]),
    );
  });

  protected text(slot: string): string | null {
    return this.view() ? (this.texts().get(slot) ?? '') : null;
  }

  protected readonly rows = computed(() =>
    this.locations.all().map(({ id, name }) => {
      const zone = this.view()?.zones.find((z) => z.id === id);
      return {
        id,
        name,
        path: zonePath('weather', id, this.i18n.lang()),
        drawn: zone
          ? {
              sky: zone.sky,
              windHue: windHue(zone.maxWindKmh),
              windTint: windTint(zone.maxWindKmh),
              windTo: `${(zone.windFromDegrees + 180) % 360}deg`,
            }
          : null,
      };
    }),
  );

  /** Official warnings for any moment of tomorrow. */
  protected readonly warnings = computed(() => {
    const day = this.view()?.day;
    if (!day) return [];
    const from = dayStart(day);
    const to = islandDayStart(from, 1);
    return this.official.warnings().filter((w) => toDate(w.onset) < to && toDate(w.expires) > from);
  });

  /** Tomorrow's plans, by the rules of Dónde ir, with each place as it will be at midday. */
  protected readonly plans = computed(() => {
    const day = this.view()?.day;
    if (!day) return [];
    const from = dayStart(day);
    const at = dayMoment(day, this.clock.now());
    const zones = (this.island.zones().data ?? []).map((z) => zoneAt(z, at, from));
    return buildRecommendations(zones, from, {
      coastalWarning: this.warnings().some((w) => w.coastal),
    }).slice(0, 3);
  });

  /** The place's own page then opens on tomorrow, not on today. */
  protected chooseTomorrow(): void {
    const day = this.view()?.day;
    if (day) this.days.select(day);
  }
}
