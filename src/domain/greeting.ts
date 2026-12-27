import { addDays, fromKey } from './dates.ts';
import type { Season } from './seasons.ts';

export interface Greeting {
  /** "MM-DD", the same day every year. */
  date: string;
  garland: Season;
  title: string;
  text: string;
}

const HOUR = 9;
/** Also shown on the next days: she may not open the app on the day itself. */
const DAYS_SHOWN = 3;

export function greetingShown({ date }: Greeting, today: string): boolean {
  // Last year's date too, for a greeting that runs over New Year.
  return [0, 1].some((back) => {
    const first = `${+today.slice(0, 4) - back}-${date}`;
    return today >= first && today < addDays(first, DAYS_SHOWN);
  });
}

/** The next moment the greeting should arrive as a notification. */
export function nextGreeting({ date }: Greeting, now: Date): Date {
  const at = (year: number) => {
    const d = fromKey(`${year}-${date}`);
    return new Date(d.getFullYear(), d.getMonth(), d.getDate(), HOUR);
  };
  const thisYear = at(now.getFullYear());
  return thisYear > now ? thisYear : at(now.getFullYear() + 1);
}
