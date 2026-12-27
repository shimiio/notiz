import { addDays } from './dates.ts';

export type Season = 'newYear' | 'spring' | 'easter' | 'sunflowers' | 'autumn' | 'birthday' | 'scissors';

/** Easter Sunday by the Julian reckoning, which most Ukrainian churches keep, as a Gregorian day. Valid 1900–2099. */
export function easter(year: number): string {
  const d = (19 * (year % 19) + 15) % 30;
  const e = (2 * (year % 4) + 4 * (year % 7) - d + 34) % 7;
  const n = d + e + 114;
  const julian = `${year}-${String(Math.floor(n / 31)).padStart(2, '0')}-${String((n % 31) + 1).padStart(2, '0')}`;
  return addDays(julian, 13);
}

/** The decoration for a day, or null for most of the year: rare things stay pleasant. */
export function seasonOf(day: string): Season | null {
  const date = day.slice(5);
  const sunday = easter(Number(day.slice(0, 4)));
  if (date >= '12-15' || date <= '01-07') return 'newYear';
  if (day >= addDays(sunday, -7) && day <= addDays(sunday, 1)) return 'easter';
  if (date >= '03-01' && date <= '03-10') return 'spring';
  if (date >= '08-20' && date <= '08-31') return 'sunflowers';
  if (date >= '10-01' && date <= '10-31') return 'autumn';
  return null;
}
