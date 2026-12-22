import { addDays, fromKey, toKey } from './dates.ts';
import { emptyData, NAME_STYLES, REMIND_OPTIONS, THEMES, type Client, type Data, type Entry, type Settings } from './types.ts';

const VERSION = 1;
const DAYS_BETWEEN = 7;

export const backupName = (today: string) => `notiz-${today}.json`;

export const toBackup = (data: Data) => JSON.stringify({ app: 'notiz', version: VERSION, ...data }, null, 2);

/** Nudge when there is something to lose and the last backup is a week old. */
export const backupDue = ({ entries, settings }: Data, today: string) =>
  entries.length > 0 && addDays(settings.backupDay, DAYS_BETWEEN) <= today;

type Raw = Record<string, unknown>;
const isObject = (x: unknown): x is Raw => typeof x === 'object' && x !== null && !Array.isArray(x);
const bad = (what: string): never => {
  throw new Error(`Bad backup: ${what}`);
};
const text = (x: unknown, what: string): string => (typeof x === 'string' ? x : bad(what));
const filled = (x: unknown, what: string): string => text(x, what) || bad(what);
const day = (x: unknown): string => {
  const s = text(x, 'date');
  return /^\d{4}-\d{2}-\d{2}$/.test(s) && toKey(fromKey(s)) === s ? s : bad('date');
};

function client(x: unknown): Client {
  if (!isObject(x)) return bad('client');
  return {
    id: filled(x.id, 'client id'), name: filled(x.name, 'client name'), note: text(x.note ?? '', 'note'),
    phone: text(x.phone ?? '', 'phone'), address: text(x.address ?? '', 'address'),
  };
}

function entry(x: unknown, clientIds: Set<string>): Entry {
  if (!isObject(x)) return bad('entry');
  const time = text(x.time, 'time');
  const price = x.price ?? null;
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) bad('time');
  if (price !== null && !(typeof price === 'number' && Number.isFinite(price) && price >= 0)) bad('price');
  return {
    id: filled(x.id, 'entry id'), date: day(x.date), time, who: filled(x.who, 'who'), service: text(x.service ?? '', 'service'),
    price: price as number | null, done: x.done === true,
    clientId: typeof x.clientId === 'string' && clientIds.has(x.clientId) ? x.clientId : null,
  };
}

function settings(x: unknown, today: string): Settings {
  const base = emptyData(today).settings;
  if (!isObject(x)) return base;
  return {
    theme: THEMES.find((v) => v === x.theme) ?? base.theme,
    names: NAME_STYLES.find((v) => v === x.names) ?? base.names,
    decorations: x.decorations !== false,
    remind: REMIND_OPTIONS.find((r) => r === x.remind) ?? base.remind,
    noteInReminder: x.noteInReminder === true,
    setupDone: x.setupDone === true,
    // The restored data is in that very file, so the week starts again.
    backupDay: today,
  };
}

const unique = <T extends { id: string }>(items: T[]): T[] =>
  new Set(items.map((i) => i.id)).size === items.length ? items : bad('repeated id');

/** Reads a backup file. Throws unless every row is sound, so a damaged file never replaces good data. */
export function parseBackup(json: string, today: string): Data {
  const raw: unknown = JSON.parse(json);
  if (!isObject(raw) || raw.app !== 'notiz') return bad('not a notiz file');
  if (typeof raw.version !== 'number' || raw.version > VERSION) return bad('made by a newer version');
  if (!Array.isArray(raw.clients) || !Array.isArray(raw.entries)) return bad('no lists');
  const clients = unique(raw.clients.map(client));
  const ids = new Set(clients.map((c) => c.id));
  return { clients, entries: unique(raw.entries.map((e) => entry(e, ids))), settings: settings(raw.settings, today) };
}
