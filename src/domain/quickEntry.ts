/** Reads one line the way it would be written in a paper diary: "16.00 Юля фарбування 60". */
export interface QuickEntry {
  time: string | null;
  who: string;
  service: string;
  price: number | null;
}

/** Word beginnings that mark where the name ends and the service starts. */
const SERVICE_STEMS = [
  'стриж', 'підстриг', 'фарб', 'уклад', 'чуб', 'чілк', 'тонув', 'мелір', 'зачіс', 'корен',
  'борід', 'борода', 'завив', 'кератин', 'мити', 'миття', 'брови', 'балаяж', 'освітл',
];

const pad = (n: number) => String(n).padStart(2, '0');

function clock(hours: string, minutes: string): string | null {
  return +hours < 24 && +minutes < 60 ? `${pad(+hours)}:${minutes}` : null;
}

function findTime(words: string[]): { index: number; time: string } | null {
  for (const [index, word] of words.entries()) {
    const m = word.match(/^(\d{1,2})[:.,](\d{2})$/);
    const time = m && clock(m[1], m[2]);
    if (time) return { index, time };
  }
  // A bare hour counts only at the start of the line: "16 Юля".
  if (words.length > 0 && /^\d{1,2}$/.test(words[0])) {
    const time = clock(words[0], '00');
    if (time) return { index: 0, time };
  }
  return null;
}

export function parseQuickEntry(line: string, knownServices: string[] = []): QuickEntry {
  const words = line.replace(/(\d)\s*(€|євро)/giu, '$1 ').split(/\s+/).filter((w) => w && w !== '+');

  const found = findTime(words);
  if (found) words.splice(found.index, 1);

  let price: number | null = null;
  if (words.length > 0 && /^\d{1,4}([.,]\d{1,2})?$/.test(words[words.length - 1])) {
    price = Number(words.pop()!.replace(',', '.'));
  }

  const starts = [...SERVICE_STEMS, ...knownServices.map((s) => s.toLowerCase().split(' ')[0]).filter(Boolean)];
  const split = words.findIndex((w, i) => i > 0 && starts.some((s) => w.toLowerCase().startsWith(s)));
  return {
    time: found?.time ?? null,
    who: words.slice(0, split < 0 ? undefined : split).join(' '),
    service: split < 0 ? '' : words.slice(split).join(' '),
    price,
  };
}

/** Puts `time` into the line, replacing the one already there. */
export function withTime(line: string, time: string): string {
  const words = line.split(/\s+/).filter(Boolean);
  const found = findTime(words);
  if (found) words.splice(found.index, 1);
  return [time, ...words].join(' ') + ' ';
}
