import { Component, computed, inject } from '@angular/core';
import { DATA_MODE } from '../../core/data/http/data-config';
import { TranslatePipe } from '../../core/i18n/t.pipe';
import { Served } from '../../core/served/served';
import { IslandStore } from '../../core/state/island.store';
import { DataCredit } from '../../shared/ui/data-credit/data-credit';
import { StatusMessage } from '../../shared/ui/status-message/status-message';
import { PlanCard } from './plan-card/plan-card';
import { WindGuide } from './wind-guide/wind-guide';
import { ZonesNow } from './zones-now/zones-now';

/**
 * Where to go today, as a way of discovering the island: the best idea first
 * and wide, the others as postcards of their places, each with the facts to
 * compare (temperature, wind, sea). Suggestions, never guarantees. Below them,
 * every place in one table and the fixed guide to windy days: the part of the
 * page that is the same every day, and so the one search engines can rely on.
 */
@Component({
  selector: 'lm-plans-page',
  host: { id: 'plans-page', class: 'page plans-page' },
  imports: [PlanCard, ZonesNow, WindGuide, StatusMessage, DataCredit, Served, TranslatePipe],
  template: `
    <header id="plans-header" class="page-head page-header">
      <!-- Reads "¿Dónde ir hoy en Lanzarote?"; the place is only for screen readers and search engines. -->
      <h1 class="t-display">
        {{ 'plans.heading.lead' | t
        }}<span class="visually-hidden">{{ 'seo.heading.plans.place' | t }}</span
        >?
      </h1>
      <!-- Always laid out, so the plans never move when the line arrives. -->
      @if (island.summary(); as summary) {
        <p id="island-summary" class="summary t-lead">{{ summary | t }}</p>
      } @else {
        <p id="island-summary" class="summary t-lead" lmServed="island"></p>
      }
      <p class="lead t-small t-muted">
        {{ (isDemo ? 'plans.leadDemo' : 'plans.lead') | t }}
      </p>
    </header>

    <div class="content">
      @switch (island.zones().status) {
        @case ('ready') {
          @if (lead(); as first) {
            <lm-plan-card id="lead-plan" class="enter-settle" [plan]="first" variant="lead" />
            @if (rest().length > 0) {
              <section id="more-plans" class="more" aria-labelledby="more-title">
                <h2 id="more-title" class="t-title">{{ 'plans.more' | t }}</h2>
                <ul class="grid plan-list">
                  @for (plan of rest(); track plan.id; let i = $index) {
                    <li class="enter-rise" [style.--i]="i + 1">
                      <lm-plan-card [plan]="plan" />
                    </li>
                  }
                </ul>
              </section>
            }
          } @else {
            <lm-status-message [title]="'today.noPlan' | t" [text]="'today.noPlan.text' | t" />
          }
        }
        @case ('error') {
          <lm-status-message
            tone="error"
            [title]="'today.compareFailed' | t"
            [text]="island.zones().error | t"
            [actionLabel]="'common.retry' | t"
            (action)="island.retry()"
          />
        }
        @default {
          <div class="skeleton lead-skeleton" [attr.aria-label]="'plans.loading' | t"></div>
          <!-- Room for the other plans, so the table below doesn't start on screen and jump away. -->
          <div class="skeleton more-skeleton" aria-hidden="true"></div>
        }
      }

      <!-- Every place at once, then what usually happens on each kind of day. -->
      <lm-zones-now />
      <lm-wind-guide />

      <footer id="plans-footer" class="page-foot">
        <lm-data-credit kind="island" [updatedAt]="island.updatedAt()" />
      </footer>
    </div>
  `,
  styles: `
    :host {
      display: block;
      padding-bottom: var(--s-10);
    }
    .page-head {
      display: grid;
      gap: var(--s-3);
      padding: calc(var(--safe-top) + var(--s-8)) var(--gutter) var(--s-8);
    }
    .summary {
      max-width: 32ch;
      min-height: 2lh;
      font-weight: 560;
    }
    .lead {
      max-width: 52ch;
    }
    .content {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: var(--s-10);
      padding: 0 var(--gutter);
    }
    .more {
      display: grid;
      gap: var(--s-4);
    }
    .grid {
      display: grid;
      gap: var(--s-4);
    }
    // Each card fills its cell, so the two in a row end at the same line.
    .grid > li {
      display: grid;
    }
    .lead-skeleton {
      height: 19.75rem;
      border-radius: var(--r-lg);
    }
    .more-skeleton {
      height: 70rem;
      border-radius: var(--r-lg);
    }
    @media (min-width: 48rem) {
      .page-head,
      .content {
        max-width: 52rem;
        margin-inline: auto;
      }
      .page-head {
        padding-top: var(--s-12);
      }
      .lead-skeleton {
        height: 13.375rem;
      }
    }
    @media (min-width: 72rem) {
      .more-skeleton {
        height: 24.5rem;
      }
      .page-head,
      .content {
        max-width: 72rem;
      }
      // Two even columns of row cards: every idea the same size, read in pairs.
      .grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: var(--s-5);
      }
    }
  `,
})
export class PlansPage {
  protected readonly island = inject(IslandStore);
  protected readonly isDemo = inject(DATA_MODE) === 'demo';

  protected readonly lead = computed(() => this.island.recommendations()[0] ?? null);
  protected readonly rest = computed(() => this.island.recommendations().slice(1));
}
