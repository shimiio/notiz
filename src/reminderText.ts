import { planReminders } from './domain/reminders';
import type { Data } from './domain/types';
import { t } from './i18n';
import type { Reminder } from './phone';

/** The planned reminders with their Ukrainian text. */
export const remindersFor = (data: Data, now: Date): Reminder[] =>
  planReminders(data, now).map((p) => {
    if (p.kind === 'morning') {
      return {
        id: p.id, at: p.at, badge: p.entries.length,
        title: t.todayClients(p.entries.length),
        body: p.entries.map((e) => `${e.time} ${e.who}`).join(', '),
      };
    }
    const what = [p.entry.who, p.entry.service].filter(Boolean).join(' · ');
    return { id: p.id, at: p.at, title: `${p.sameDay ? t.today : t.tomorrow} ${p.entry.time} — ${what}`, body: p.note };
  });
