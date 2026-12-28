import { LOCATIONS } from '../core/data/locations';
import { Lang, msg, Msg } from '../core/i18n/i18n.model';
import { pagePath, zonePath } from '../core/i18n/localized-paths';
import { translate } from '../core/i18n/translate';
import {
  bestLows,
  bestLowWords,
  monthOf,
  tideRows,
  tideTable,
  todayLine,
} from '../core/insights/tide-table.insight';
import { LocationId } from '../core/models';
import { islandDateKey } from '../core/utils/time';
import { ServedToday } from './served-today';

/** Every row the prerendered page has (features/tides/tides.page.ts). */
const ROWS = 31;
const BEST = 4;

/**
 * This month's table, for the HTML the Worker serves: each cell by the name
 * the prerendered page gave it. The site may have been built in another
 * month, so every cell is written, the empty ones too. Without a place
 * (/mareas) it is the app's default one, said by its name.
 */
export function servedTides(zone: LocationId | null, now: Date, lang: Lang): ServedToday {
  const place = LOCATIONS.find((l) => l.id === zone) ?? LOCATIONS[0];
  const today = islandDateKey(now);
  const month = { month: monthOf(today) };
  const days = tideTable(place.id, month.month);
  if (!days) return { day: today, texts: {}, descriptions: {} };
  const t = (text: Msg | null | undefined) => (text ? translate(text, lang) : '');

  const line = todayLine(days, today);
  const texts: Record<string, string> = {
    'tides.today': t(line),
    'tides.month': t(msg('tides.month', { month })),
  };
  const rows = tideRows(days);
  for (let i = 0; i < ROWS; i++) {
    const row = rows.at(i);
    const name = `tides.d${i + 1}`;
    texts[name] = t(row?.label);
    texts[`${name}.size`] = t(row?.size);
    texts[`${name}.moon`] = t(row?.moon);
    for (const n of [0, 1]) {
      texts[`${name}.high${n}`] = t(row?.highs[n]?.time);
      texts[`${name}.high${n}m`] = t(row?.highs[n]?.height);
      texts[`${name}.low${n}`] = t(row?.lows[n]?.time);
      texts[`${name}.low${n}m`] = t(row?.lows[n]?.height);
    }
  }
  const best = bestLows(days);
  for (let i = 0; i < BEST; i++) texts[`tides.best${i}`] = best[i] ? t(bestLowWords(best[i])) : '';

  const path = zone ? zonePath('tides', place.id, lang) : pagePath('tides', lang);
  const description = msg(zone ? 'served.description.tidesZone' : 'served.description.tides', {
    place: place.name,
    month,
    today: line ?? '',
  });
  return { day: today, texts, descriptions: { [path]: t(description) } };
}
