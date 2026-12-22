import { useMemo, useState } from 'react';
import { ClientSheet } from '../components/ClientSheet';
import { AddSheet } from '../components/AddSheet';
import { Calendar } from '../components/Calendar';
import { DoneSheet } from '../components/DoneSheet';
import { EditSheet } from '../components/EditSheet';
import { EntryCard } from '../components/EntryCard';
import { shiftMonth } from '../domain/dates';
import { expectedPrice, onDay, unconfirmed } from '../domain/diary';
import { newId } from '../domain/id';
import type { Client, Entry } from '../domain/types';
import { formatDay, formatMonth } from '../format';
import { t } from '../i18n';

interface Props {
  today: string;
  entries: Entry[];
  clients: Client[];
  onSave: (entry: Entry) => void;
  onRemove: (id: string) => void;
  onSaveClient: (client: Client) => void;
  onOpenTest: () => void;
}

type Open = { kind: 'add' } | { kind: 'edit' | 'done' | 'remember'; entry: Entry } | null;

const roundButton = 'flex size-11 items-center justify-center rounded-full text-2xl active:bg-muted';

export function Diary({ today, entries, clients, onSave, onRemove, onSaveClient, onOpenTest }: Props) {
  const [selected, setSelected] = useState(today);
  const [month, setMonth] = useState(today);
  const [open, setOpen] = useState<Open>(null);

  const goTo = (day: string) => {
    setSelected(day);
    setMonth(day);
  };
  const close = () => setOpen(null);
  const save = (entry: Entry) => {
    onSave(entry);
    goTo(entry.date);
    close();
  };

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const e of entries) map.set(e.date, (map.get(e.date) ?? 0) + 1);
    return map;
  }, [entries]);
  const dayEntries = onDay(entries, selected);
  const forgotten = unconfirmed(entries, today);

  const noteFor = (entry: Entry) => {
    const client = clients.find((c) => c.id === entry.clientId);
    const shared = client && clients.filter((c) => c.name === client.name).length > 1;
    return shared ? client.note : '';
  };

  return (
    <main className="mx-auto min-h-dvh max-w-md pt-[calc(env(safe-area-inset-top)+16px)] pb-48">
      <header className="flex items-center justify-between pr-2 pb-3 pl-5">
        <h1 className="text-2xl font-extrabold">{formatMonth(month)}</h1>
        <div className="flex">
          <button type="button" aria-label={t.reminderTest} onClick={onOpenTest} className={roundButton}>
            <svg viewBox="0 0 24 24" className="size-5 fill-none stroke-current stroke-2" aria-hidden="true">
              <path d="M6 9a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7zM10 20h4" />
            </svg>
          </button>
          <button type="button" aria-label={t.prevMonth} onClick={() => setMonth(shiftMonth(month, -1))} className={roundButton}>‹</button>
          <button type="button" aria-label={t.nextMonth} onClick={() => setMonth(shiftMonth(month, 1))} className={roundButton}>›</button>
        </div>
      </header>

      <Calendar month={month} today={today} selected={selected} counts={counts} onSelect={goTo} />

      {forgotten.length > 0 && forgotten[0].date !== selected && (
        <button
          type="button" onClick={() => goTo(forgotten[0].date)}
          className="mx-5 mt-4 flex min-h-12 w-[calc(100%-2.5rem)] items-center justify-between rounded-2xl bg-blush px-4 font-bold"
        >
          {t.unconfirmed(forgotten.length)} <span className="text-accent">{t.show}</span>
        </button>
      )}

      <section className="px-5 pt-5">
        <div className="mb-2.5 flex min-h-11 items-center justify-between gap-3">
          <h2 className="text-lg font-extrabold">{formatDay(selected)}</h2>
          {(selected !== today || month.slice(0, 7) !== today.slice(0, 7)) && (
            <button type="button" onClick={() => goTo(today)} className="min-h-11 shrink-0 font-bold text-accent">{t.today}</button>
          )}
        </div>
        {dayEntries.length === 0 ? (
          <p className="rounded-2xl border-[1.5px] border-dashed border-line p-5 text-center font-semibold text-soft">{t.noEntries}</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {dayEntries.map((entry) => (
              <EntryCard
                key={entry.id} entry={entry} note={noteFor(entry)} today={today}
                onEdit={() => setOpen({ kind: 'edit', entry })}
                onDone={() => setOpen({ kind: 'done', entry })}
                onRemember={() => setOpen({ kind: 'remember', entry })}
              />
            ))}
          </ul>
        )}
      </section>

      <div className="pointer-events-none fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+4rem)] mx-auto max-w-md bg-linear-to-t from-paper from-60% px-5 pt-8 pb-3">
        <button
          type="button" onClick={() => setOpen({ kind: 'add' })}
          className="pointer-events-auto min-h-16 w-full rounded-2xl bg-accent text-xl font-extrabold text-white shadow-lg shadow-accent/30 active:opacity-80"
        >
          + {t.add}
        </button>
      </div>

      {open?.kind === 'add' && (
        <AddSheet day={selected < today ? today : selected} today={today} entries={entries} clients={clients} onSave={save} onClose={close} />
      )}
      {open?.kind === 'edit' && (
        <EditSheet entry={open.entry} onSave={save} onRemove={() => { onRemove(open.entry.id); close(); }} onClose={close} />
      )}
      {open?.kind === 'done' && (
        <DoneSheet
          entry={open.entry} suggested={expectedPrice(open.entry, entries)}
          onDone={(price) => save({ ...open.entry, done: true, price })} onClose={close}
        />
      )}
      {open?.kind === 'remember' && (
        <ClientSheet
          client={{ id: newId(), name: open.entry.who, note: '' }} clients={clients} onClose={close}
          onSave={(client) => {
            onSaveClient(client);
            save({ ...open.entry, who: client.name, clientId: client.id });
          }}
        />
      )}
    </main>
  );
}
