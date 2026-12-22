import { addDays, fromKey, toKey } from './dates.ts';

/** Reads one line the way it would be written in a paper diary: "16.00 Юля фарбування 60". */
export interface QuickEntry {
  /** Day written in the line itself, if any: "23.12", "23 грудня", "завтра". */
  date: string | null;
  time: string | null;
  who: string;
  service: string;
  price: number | null;
}

/** Word beginnings that mark a service. */
const SERVICE_STEMS = [
  'стриж', 'підстриг', 'фарб', 'уклад', 'чуб', 'чілк', 'тонув', 'мелір', 'зачіс', 'корен',
  'борід', 'борода', 'завив', 'кератин', 'мити', 'миття', 'брови', 'балаяж', 'освітл',
];
const JOINERS = ['і', 'й', 'та', '+'];
const DAY_WORDS: Record<string, number> = { сьогодні: 0, завтра: 1, післязавтра: 2 };
const MONTHS = ['січня', 'лютого', 'березня', 'квітня', 'травня', 'червня', 'липня', 'серпня', 'вересня', 'жовтня', 'листопада', 'грудня'];

const pad = (n: number) => String(n).padStart(2, '0');

function clock(word: string): string | null {
  const m = word.match(/^(\d{1,2})[:.,](\d{2})$/);
  return m && +m[1] < 24 && +m[2] < 60 ? `${pad(+m[1])}:${m[2]}` : null;
}

/** A real calendar day, or null. Without a year it is the one nearest to today. */
function calendarDay(day: number, month: number, year: number | null, today: string): string | null {
  const make = (y: number) => {
    const key = `${y}-${pad(month)}-${pad(day)}`;
    return toKey(fromKey(key)) === key ? key : null;
  };
  if (year !== null) return make(year < 100 ? 2000 + year : year);
  const thisYear = make(+today.slice(0, 4));
  return thisYear && thisYear < addDays(today, -180) ? make(+today.slice(0, 4) + 1) : thisYear;
}

/** Removes the day from `words` and returns it. */
function takeDate(words: string[], today: string): string | null {
  for (const [i, word] of words.entries()) {
    const offset = DAY_WORDS[word.toLowerCase()];
    if (offset !== undefined) {
      words.splice(i, 1);
      return addDays(today, offset);
    }
    const month = MONTHS.indexOf(words[i + 1]?.toLowerCase());
    // "23.12.2026", "23/12", "23.12." can only be a day.
    const sure = word.match(/^(\d{1,2})[./](\d{1,2})[./](\d{2}|\d{4})$/) ?? word.match(/^(\d{1,2})\/(\d{1,2})$/) ?? word.match(/^(\d{1,2})\.(\d{1,2})\.$/);
    const day = month >= 0 && /^\d{1,2}$/.test(word)
      ? calendarDay(+word, month + 1, null, today)
      : sure && calendarDay(+sure[1], +sure[2], sure[3] ? +sure[3] : null, today);
    if (day) {
      words.splice(i, month >= 0 ? 2 : 1);
      return day;
    }
  }

  // "23.12" may be a day or a time. Only numbers at the start of the line are considered: later ones are prices.
  const lead = words.findIndex((w) => !/^\d/.test(w));
  const numbers = words.slice(0, lead < 0 ? undefined : lead);
  for (const [i, word] of numbers.entries()) {
    const m = word.match(/^(\d{1,2})[.,](\d{2})$/);
    const day = m && calendarDay(+m[1], +m[2], null, today);
    if (!day) continue;
    const otherIsTime = numbers.some((w, j) => j !== i && clock(w));
    // Nobody books a haircut at 23:12 or 10:12, but 10:05 and 10:10 are possible.
    const oddTime = +m[1] < 6 || +m[1] > 21 || +m[2] % 5 !== 0;
    if (otherIsTime || oddTime) {
      words.splice(i, 1);
      return day;
    }
  }
  return null;
}

/** Removes the time from `words` and returns it. */
function takeTime(words: string[]): string | null {
  const i = words.findIndex((w) => clock(w));
  if (i >= 0) return clock(words.splice(i, 1)[0]);
  // A bare hour counts only at the start of the line: "16 Юля".
  if (/^\d{1,2}$/.test(words[0] ?? '') && +words[0] < 24) return `${pad(+words.shift()!)}:00`;
  return null;
}

const split = (line: string) => line.split(/\s+/).filter(Boolean);

/** Tells the name from the service, whichever comes first. */
function nameAndService(words: string[], knownServices: string[]): [who: string, service: string] {
  const starts = [...SERVICE_STEMS, ...knownServices.map((s) => s.toLowerCase().split(' ')[0]).filter(Boolean)];
  const isService = (w: string) => starts.some((s) => w.toLowerCase().startsWith(s));

  let from = words.findIndex(isService);
  if (from < 0) return [words.join(' '), ''];
  if (from > 0) return [words.slice(0, from).join(' '), words.slice(from).join(' ')];
  // "стрижка і фарбування Юля"
  while (from < words.length && (isService(words[from]) || (JOINERS.includes(words[from]) && isService(words[from + 1] ?? '')))) from++;
  const who = words.slice(from).join(' ');
  // Only a service was written: better an entry called "стрижка" than none.
  return who ? [who, words.slice(0, from).join(' ')] : [words.join(' '), ''];
}

export function parseQuickEntry(line: string, today: string, knownServices: string[] = []): QuickEntry {
  const words = split(line.replace(/(\d)\s*(€|євро)/giu, '$1 ')).filter((w) => w !== '+');
  const date = takeDate(words, today);
  const time = takeTime(words);

  let price: number | null = null;
  if (/^\d{1,4}([.,]\d{1,2})?$/.test(words.at(-1) ?? '')) price = Number(words.pop()!.replace(',', '.'));

  const [who, service] = nameAndService(words, knownServices);
  return { date, time, who, service, price };
}

/** Puts `time` at the start of the line, replacing the one already there. A written day is dropped: the date field has it. */
export function withTime(line: string, time: string, today: string): string {
  const words = split(line);
  takeDate(words, today);
  takeTime(words);
  return [time, ...words].join(' ') + ' ';
}
