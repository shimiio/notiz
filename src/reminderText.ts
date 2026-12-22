import { nextGreeting } from './domain/greeting';
import { planReminders } from './domain/reminders';
import type { Data } from './domain/types';
import { entryTitle } from './format';
import { greeting } from './greeting';
import { t } from './i18n';
import type { Reminder } from './phone';

/** Above every visit id. */
const GREETING_ID = 2_100_000_000;

/** The planned reminders with their Ukrainian text. */
export const remindersFor = (data: Data, now: Date): Reminder[] => [
  ...(greeting ? [{ id: GREETING_ID, at: nextGreeting(greeting, now), title: greeting.title, body: greeting.text }] : []),
  ...planReminders(data, now).map((p) => {
    if (p.kind === 'morning') {
      return {
        id: p.id, at: p.at, badge: p.entries.length,
        title: t.todayClients(p.entries.length),
        body: p.entries.map((e) => `${e.time} ${entryTitle(e)}`).join(', '),
      };
    }
    const what = [entryTitle(p.entry), p.entry.who && p.entry.service].filter(Boolean).join(' · ');
    return { id: p.id, at: p.at, title: `${p.sameDay ? t.today : t.tomorrow} ${p.entry.time} — ${what}`, body: p.note };
  }),
];
