import { LOCATIONS } from '../data/locations';
import { translate } from '../i18n/translate';
import { harmonicExtremes, moonAge } from '../tides/harmonics';
import { TIDE_CONSTANTS } from '../tides/tide-constants';
import { TIME } from '../utils/time';
import {
  addMonths,
  bestLows,
  bestLowWords,
  daysIn,
  tideRows,
  tideTable,
  todayLine,
} from './tide-table.insight';

const at = (iso: string) => Date.parse(iso);

describe('the astronomical tide', () => {
  it('agrees with the constants of the Arrecife tide gauge', () => {
    // TICON-4, station "arre" (IEO), CC BY 4.0: 22 October 2026, island time minus one hour.
    const gauge = [
      { isHigh: false, at: at('2026-10-22T04:39:00Z'), heightM: -0.62 },
      { isHigh: true, at: at('2026-10-22T10:48:00Z'), heightM: 0.79 },
      { isHigh: false, at: at('2026-10-22T17:07:00Z'), heightM: -0.86 },
    ];
    const ours = harmonicExtremes(
      TIDE_CONSTANTS['arrecife'],
      at('2026-10-22T00:00:00Z'),
      at('2026-10-22T20:00:00Z'),
    );
    expect(ours).toHaveLength(3);
    ours.forEach((e, i) => {
      expect(e.isHigh).toBe(gauge[i].isHigh);
      expect(Math.abs(e.at - gauge[i].at)).toBeLessThan(15 * TIME.MINUTE);
      expect(e.heightM).toBeCloseTo(gauge[i].heightM, 1);
    });
  });

  it('knows the Moon: two eclipses and a full moon, within the hour', () => {
    // An eclipse of the Sun is a new moon to the minute.
    const newMoons = ['2026-08-12T17:37:00Z', '2027-08-02T10:05:00Z'];
    for (const iso of newMoons) {
      const age = moonAge(at(iso));
      expect(Math.min(age, 360 - age)).toBeLessThan(0.5);
    }
    expect(Math.abs(moonAge(at('2026-12-24T01:28:00Z')) - 180)).toBeLessThan(0.5);
  });
});

describe('the month of tides', () => {
  it('has constants for every place', () => {
    for (const { id } of LOCATIONS) expect(tideTable(id, '2026-12'), id).toHaveLength(31);
    expect(tideTable('papagayo', '2026-12')).toBeNull();
  });

  it('has every day of any month, with one or two of each tide', () => {
    for (let i = 0; i < 24; i++) {
      const month = addMonths('2026-12', i);
      const days = tideTable('famara', month)!;
      expect(days.map((d) => d.date)).toEqual(
        Array.from(
          { length: daysIn(month) },
          (_, n) => `${month}-${String(n + 1).padStart(2, '0')}`,
        ),
      );
      for (const day of days) {
        for (const list of [day.highs, day.lows]) {
          expect(list.length).toBeGreaterThanOrEqual(1);
          expect(list.length).toBeLessThanOrEqual(2);
        }
      }
    }
  });

  it('marks the big tides just after the new and the full moon, and the small ones after the quarters', () => {
    const days = tideTable('arrecife', '2026-12')!;
    const dayOf = (moon: string) => days.findIndex((d) => d.moon === moon) + 1;
    expect([dayOf('nueva'), dayOf('llena')]).toEqual([9, 24]);
    expect(days[dayOf('llena') + 1].size).toBe('vivas');
    const marked = (size: string) => days.filter((d) => d.size === size).length;
    expect(marked('vivas')).toBeGreaterThanOrEqual(4);
    expect(marked('muertas')).toBeGreaterThanOrEqual(4);
  });

  it('picks the lowest tides of the day, never at night', () => {
    const lows = bestLows(tideTable('arrieta', '2026-12')!);
    expect(lows).toHaveLength(4);
    for (const low of lows) {
      const hour = new Date(low.time).getUTCHours();
      expect(hour).toBeGreaterThanOrEqual(8);
      expect(hour).toBeLessThanOrEqual(18);
      expect(low.heightM).toBeLessThan(-0.9);
    }
    expect(translate(bestLowWords(lows[0]), 'es')).toMatch(
      /^[A-ZÁÉÍÓÚ][a-záéíóú]+ \d+, hacia las \d\d:\d\d: −\d,\d m$/,
    );
  });

  it('says each row and today in words', () => {
    const days = tideTable('famara', '2026-12')!;
    const row = tideRows(days)[27];
    expect(translate(row.label, 'es')).toBe('lun 28');
    expect(translate(row.highs[0].height, 'es')).toMatch(/^\+\d,\d m$/);
    expect(translate(todayLine(days, '2026-12-28')!, 'es')).toMatch(
      /^Hoy, 28 de diciembre\. Pleamar hacia las \d\d:\d\d y \d\d:\d\d; bajamar hacia/,
    );
    expect(todayLine(days, '2027-01-01')).toBeNull();
  });
});
