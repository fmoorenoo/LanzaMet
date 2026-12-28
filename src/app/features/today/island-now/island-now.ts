import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { msg } from '../../../core/i18n/i18n.model';
import { I18n } from '../../../core/i18n/i18n.store';
import { zonePath } from '../../../core/i18n/localized-paths';
import { PathPipe } from '../../../core/i18n/path.pipe';
import { TranslatePipe } from '../../../core/i18n/t.pipe';
import { islandSummary, zoneWords } from '../../../core/insights/island.insight';
import { zoneAt } from '../../../core/insights/moment.insight';
import { windHue, windTint } from '../../../core/insights/wind.insight';
import { Served } from '../../../core/served/served';
import { DayStore } from '../../../core/state/day.store';
import { IslandStore } from '../../../core/state/island.store';
import { LocationsStore } from '../../../core/state/locations.store';
import { DayButton } from '../../../shared/ui/day-button/day-button';
import { Icon } from '../../../shared/ui/icon/icon';
import { SkyGlyph } from '../../../shared/ui/sky-glyph/sky-glyph';
import { StatusMessage } from '../../../shared/ui/status-message/status-message';

/**
 * The whole island on the home page: one sentence that compares its coasts,
 * and the nine places with what tells them apart, each leading to its own
 * page. It opens the page for a visitor who has chosen no place yet (they
 * asked for "Lanzarote", not for one town); for the rest it comes after
 * their place. Places keep their order, so nothing jumps when data arrives.
 */
@Component({
  selector: 'lm-island-now',
  imports: [RouterLink, DayButton, Icon, Served, SkyGlyph, StatusMessage, PathPipe, TranslatePipe],
  templateUrl: './island-now.html',
  styleUrl: './island-now.scss',
  host: {
    id: 'island-now',
    class: 'island-now',
    role: 'region',
    'aria-labelledby': 'island-now-title',
    '[class.is-first]': 'first()',
  },
})
export class IslandNow {
  /** It opens the page: its title is then the page's own. */
  readonly first = input(false);

  protected readonly island = inject(IslandStore);
  protected readonly days = inject(DayStore);
  private readonly locations = inject(LocationsStore);
  private readonly i18n = inject(I18n);

  /** Every place at the day's moment: as it is now, or at a later day's midday. */
  private readonly zones = computed(() => {
    const zones = this.island.zones().data ?? [];
    if (this.days.isToday()) return zones;
    const at = this.days.moment();
    const from = this.days.from();
    return zones.map((zone) => zoneAt(zone, at, from));
  });

  protected readonly summary = computed(() => islandSummary(this.zones()));

  protected readonly rows = computed(() => {
    const lang = this.i18n.lang();
    const here = this.locations.hasChosen() ? this.locations.selected()?.id : null;
    return this.locations.all().map((location) => {
      const zone = this.zones().find((z) => z.location.id === location.id);
      const weather = zone?.weather.current;
      return {
        id: location.id,
        name: location.name,
        path: zonePath('weather', location.id, lang),
        isHere: location.id === here,
        now:
          zone && weather
            ? {
                words: zoneWords(zone),
                sky: weather.sky,
                isDaylight: weather.isDaylight,
                temperature: Math.round(weather.temperatureC),
                wind: msg('islandNow.wind', { speed: Math.round(weather.wind.speedKmh) }),
                windHue: windHue(weather.wind.speedKmh),
                windTint: windTint(weather.wind.speedKmh),
                windTo: `${(weather.wind.fromDegrees + 180) % 360}deg`,
              }
            : null,
      };
    });
  });
}
