import { computed, Directive, inject, input } from '@angular/core';
import { ServedStore } from './served.store';

/**
 * A place for a piece of today's data while the forecast loads: `island`,
 * `famara.temp`… Prerendered pages carry it empty (with its name in
 * `data-served`), the Worker fills it in as it serves the page
 * (server/pages.ts), and the app shows the same words until its own arrive.
 * The names are the ones in src/app/served/served-today.ts.
 *
 * A page whose own words go in the same element hands them over in `live`,
 * null until they are ready.
 */
@Directive({
  selector: '[lmServed]',
  host: { '[attr.data-served]': 'lmServed()', '[textContent]': 'text()' },
})
export class Served {
  readonly lmServed = input.required<string>();
  readonly live = input<string | null>(null);

  private readonly store = inject(ServedStore);
  protected readonly text = computed(() => this.live() ?? this.store.text(this.lmServed()));
}
