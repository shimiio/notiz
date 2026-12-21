import type { Client, Entry } from './types';

export const byTime = (a: Entry, b: Entry) => (a.date + a.time).localeCompare(b.date + b.time);

export const onDay = (entries: Entry[], date: string) => entries.filter((e) => e.date === date).sort(byTime);

/** Visits from earlier days that nobody marked done, oldest first. */
export const unconfirmed = (entries: Entry[], today: string) =>
  entries.filter((e) => !e.done && e.date < today).sort(byTime);

export const lastVisit = (entries: Entry[], clientId: string): Entry | undefined =>
  entries.filter((e) => e.clientId === clientId && e.done).sort(byTime).at(-1);

/** Clients whose name starts with what is typed, most recently visited first. */
export function suggestClients(clients: Client[], entries: Entry[], who: string): Client[] {
  const q = who.trim().toLowerCase();
  if (!q) return [];
  const last = (c: Client) => lastVisit(entries, c.id)?.date ?? '';
  return clients
    .filter((c) => c.name.toLowerCase().startsWith(q))
    .sort((a, b) => last(b).localeCompare(last(a)))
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
