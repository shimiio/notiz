import { addDays, fromKey, toKey } from './dates.ts';
import { byTime } from './diary.ts';
import type { Data, Entry, Remind } from './types.ts';

export const EVENING = '18:00';
export const MORNING = '08:00';
/** Android refuses more than 500 alarms per app; the rest are set the next time the app opens. */
const MAX = 300;

export type Planned =
  | { kind: 'visit'; id: number; at: Date; entry: Entry; /** The visit is on the day of the reminder. */ sameDay: boolean; note: string }
  | { kind: 'morning'; id: number; at: Date; entries: Entry[] };

const atTime = (day: string, time: string) => {
  const d = fromKey(day);
  const [h, m] = time.split(':').map(Number);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), h, m);
};

function remindAt(entry: Entry, remind: Remind): Date | null {
  if (remind === 'evening') return atTime(addDays(entry.date, -1), EVENING);
  if (remind === 'day') return atTime(addDays(entry.date, -1), entry.time);
  if (remind === 'twoHours') return new Date(atTime(entry.date, entry.time).getTime() - 2 * 3_600_000);
  return null;
}

/** Android wants a whole number as id. The same visit always gets the same one, above all morning ids. */
function visitId(entryId: string): number {
  let hash = 0x811c9dc5;
  for (const ch of entryId) hash = Math.imul(hash ^ ch.codePointAt(0)!, 0x01000193) >>> 0;
  return 1_000_000_000 + (hash % 1_000_000_000);
}

/** 2026-12-22 becomes 20261222. */
const morningId = (day: string) => Number(day.replaceAll('-', ''));

/** Every notification that should be waiting in the phone right now, soonest first. */
export function planReminders({ entries, clients, settings }: Data, now: Date): Planned[] {
  const waiting = entries.filter((e) => !e.done).sort(byTime);
  const plan: Planned[] = [];
  const days = new Map<string, Entry[]>();
  for (const entry of waiting) {
    days.set(entry.date, [...(days.get(entry.date) ?? []), entry]);
    const at = remindAt(entry, settings.remind);
    if (!at) continue;
    const note = settings.noteInReminder ? (clients.find((c) => c.id === entry.clientId)?.note ?? '') : '';
    plan.push({ kind: 'visit', id: visitId(entry.id), at, entry, sameDay: toKey(at) === entry.date, note });
  }
  for (const [day, list] of days) {
    plan.push({ kind: 'morning', id: morningId(day), at: atTime(day, MORNING), entries: list });
  }
  return plan
    .filter((p) => p.at > now)
    .sort((a, b) => a.at.getTime() - b.at.getTime())
    .slice(0, MAX);
}
