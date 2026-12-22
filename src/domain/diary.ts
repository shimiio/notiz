import type { Client, Entry } from './types.ts';

export const byTime = (a: Entry, b: Entry) => (a.date + a.time).localeCompare(b.date + b.time);

export const onDay = (entries: Entry[], date: string) => entries.filter((e) => e.date === date).sort(byTime);

/** Visits from earlier days that nobody marked done, oldest first. */
export const unconfirmed = (entries: Entry[], today: string) =>
  entries.filter((e) => !e.done && e.date < today).sort(byTime);

export const lastVisit = (entries: Entry[], clientId: string): Entry | undefined =>
  entries.filter((e) => e.clientId === clientId && e.done).sort(byTime).at(-1);

/** Clients whose name starts with what is typed, most recently visited first. */
/** Matches the beginning of any word in the name or note, so "собак" finds "Юля · з собакою". Names come first. */
export function suggestClients(clients: Client[], entries: Entry[], who: string): Client[] {
  const q = who.trim().toLowerCase();
  if (!q) return [];
  const last = (c: Client) => lastVisit(entries, c.id)?.date ?? '';
  const byName = (c: Client) => c.name.toLowerCase().startsWith(q);
  const byWords = (c: Client) => {
    const words = `${c.name} ${c.note}`.toLowerCase().split(/[\s,]+/);
    return q.length > 1 && q.split(/\s+/).every((part) => words.some((w) => w.startsWith(part)));
  };
  return clients
    .filter((c) => byName(c) || byWords(c))
    .sort((a, b) => Number(byName(b)) - Number(byName(a)) || last(b).localeCompare(last(a)))
    .slice(0, 4);
}

/** The price to offer when marking an entry done. */
export const expectedPrice = (entry: Entry, entries: Entry[]): number | null =>
  entry.price ?? (entry.clientId ? (lastVisit(entries, entry.clientId)?.price ?? null) : null);

/** Empty text means "no price"; undefined means the text is not a valid amount. */
export function parsePrice(text: string): number | null | undefined {
  const s = text.trim().replace(',', '.');
  if (!s) return null;
  return /^\d+(\.\d{1,2})?$/.test(s) ? Number(s) : undefined;
}

const sum = (entries: Entry[]) => entries.reduce((total, e) => total + (e.price ?? 0), 0);

/** Finished visits of a client, newest first, and what they paid in total. */
export function clientHistory(entries: Entry[], clientId: string) {
  const visits = entries.filter((e) => e.clientId === clientId && e.done).sort(byTime).reverse();
  return { visits, earned: sum(visits) };
}

/** Money of the month that contains `day`. Only visits marked done count as earned. */
export function monthMoney(entries: Entry[], day: string, today: string) {
  const month = entries.filter((e) => e.date.slice(0, 7) === day.slice(0, 7));
  const visits = month.filter((e) => e.done).sort(byTime).reverse();
  return { visits, earned: sum(visits), expected: sum(month.filter((e) => !e.done && e.date >= today)) };
}

const sameName = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** Clients already remembered under exactly this name. */
export const namesakes = (clients: Client[], name: string) => clients.filter((c) => sameName(c.name, name));

/** A second client with the same name needs a note that tells them apart. */
export const needsNote = (clients: Client[], client: Client) =>
  clients.some((c) => c.id !== client.id && sameName(c.name, client.name) && (!client.note.trim() || sameName(c.note, client.note)));

/** Clients matching the search in name or note, by name. */
export const searchClients = (clients: Client[], query: string) =>
  clients
    .filter((c) => `${c.name} ${c.note}`.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a, b) => a.name.localeCompare(b.name, 'uk') || a.note.localeCompare(b.note, 'uk'));
