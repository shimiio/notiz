import { useMemo, useState, type ReactNode } from 'react';
import { ClientSheet } from '../components/ClientSheet';
import { AddSheet } from '../components/AddSheet';
import { Calendar } from '../components/Calendar';
import { DoneSheet } from '../components/DoneSheet';
import { EditSheet } from '../components/EditSheet';
import { EntryCard } from '../components/EntryCard';
import { Chip, Notice } from '../components/ui';
import { GreetingCard } from '../components/GreetingCard';
import { Decoration } from '../components/Decoration';
import { phone } from '../phone';
import { seasonOf } from '../domain/seasons';
import { shiftMonth } from '../domain/dates';
import { expectedPrice, namesakes, onDay, unconfirmed } from '../domain/diary';
import { newId } from '../domain/id';
import type { Greeting } from '../domain/greeting';
import type { Client, Entry } from '../domain/types';
import { formatMonth, formatWeekday } from '../format';
import { t } from '../i18n';

interface Props {
  today: string;
  entries: Entry[];
  clients: Client[];
  onSave: (entry: Entry) => void;
  onRemove: (id: string) => void;
  onSaveClient: (client: Client) => void;
  onOpenSettings: () => void;
  decorations: boolean;
  greeting: Greeting | null;
  /** Notices shown above the day. */
  children?: ReactNode;
}

type Open = { kind: 'add' } | { kind: 'edit' | 'done' | 'remember'; entry: Entry } | null;

const roundButton = 'flex size-11 items-center justify-center rounded-full text-2xl active:bg-muted';

export function Diary({ today, entries, clients, onSave, onRemove, onSaveClient, onOpenSettings, decorations, greeting, children }: Props) {
  const [selected, setSelected] = useState(today);
  const [month, setMonth] = useState(today);
  const [open, setOpen] = useState<Open>(null);

  const [justDone, setJustDone] = useState('');
  const season = !decorations ? null : greeting?.garland ?? seasonOf(today);

  const goTo = (day: string) => {
    setSelected(day);
    setMonth(day);
  };
  // Android keeps the app in memory for days: on a new day show that day, not the one left open yesterday.
  const [shownToday, setShownToday] = useState(today);
  if (shownToday !== today) {
    setShownToday(today);
    goTo(today);
  }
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
      {season && <Decoration season={season} />}
      <header className="flex items-center justify-between pr-2 pb-3 pl-5">
        <h1 className="text-2xl font-extrabold">{formatMonth(month)}</h1>
        <div className="flex">
          <button type="button" aria-label={t.settings} onClick={onOpenSettings} className={roundButton}>
            <svg viewBox="0 0 24 24" className="size-5 fill-none stroke-current stroke-2" aria-hidden="true">
              <path d="M4 7h9M17 7h3M4 17h3M11 17h9M15 4.5v5M9 14.5v5" />
            </svg>
          </button>
          <button type="button" aria-label={t.prevMonth} onClick={() => setMonth(shiftMonth(month, -1))} className={roundButton}>‹</button>
          <button type="button" aria-label={t.nextMonth} onClick={() => setMonth(shiftMonth(month, 1))} className={roundButton}>›</button>
        </div>
      </header>

      {greeting && <div className="px-5 pb-4"><GreetingCard greeting={greeting} /></div>}

      <Calendar month={month} today={today} selected={selected} counts={counts} onSelect={goTo} />

      <div className="flex flex-col gap-2 px-5 pt-4 empty:hidden">
        {children}
        {forgotten.length > 0 && forgotten[0].date !== selected && (
          <Notice text={t.unconfirmed(forgotten.length)} action={t.show} onClick={() => goTo(forgotten[0].date)} />
        )}
      </div>

      <section className="px-5 pt-5">
        {/* Like the page head of a paper diary: big number, weekday over month, red rule. */}
        <div className="flex items-center justify-between gap-3 border-b-2 border-accent pb-2">
          <h2 className="flex items-center gap-3">
            <span className="text-6xl leading-none font-extrabold tracking-tighter">{Number(selected.slice(8))}</span>
            <span className="leading-snug">
              <span className="block text-lg font-extrabold">{formatWeekday(selected)}</span>
              <span className="block text-sm text-soft">{formatMonth(selected)}</span>
            </span>
          </h2>
          {(selected !== today || month.slice(0, 7) !== today.slice(0, 7)) && (
            <button type="button" onClick={() => goTo(today)} className="min-h-11 shrink-0 font-bold text-accent">{t.today}</button>
          )}
        </div>
        {dayEntries.length === 0 ? (
          <p className="border-b-[1.5px] border-line py-5 font-semibold text-soft">{t.noEntries}</p>
        ) : (
          <ul>
            {dayEntries.map((entry) => (
              <EntryCard
                key={entry.id} entry={entry} note={noteFor(entry)} today={today} justDone={entry.id === justDone}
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
        <EditSheet entry={open.entry} client={clients.find((c) => c.id === open.entry.clientId)} onSave={save} onRemove={() => { onRemove(open.entry.id); close(); }} onClose={close} />
      )}
      {open?.kind === 'done' && (
        <DoneSheet
          entry={open.entry} suggested={expectedPrice(open.entry, entries)}
          onDone={(price) => { phone.buzz(); setJustDone(open.entry.id); save({ ...open.entry, done: true, price }); }} onClose={close}
        />
      )}
      {open?.kind === 'remember' && (
        <ClientSheet
          title={t.remember} client={{ id: newId(), name: open.entry.who, note: '', phone: '', address: '' }} clients={clients} onClose={close}
          onSave={(client) => {
            onSaveClient(client);
            save({ ...open.entry, who: client.name, clientId: client.id });
          }}
          top={namesakes(clients, open.entry.who).length > 0 && (
            <div className="flex flex-col gap-2">
              <p className="font-bold">{t.knownClient}</p>
              <div className="flex flex-wrap gap-2">
                {namesakes(clients, open.entry.who).map((c) => (
                  <Chip key={c.id} onClick={() => save({ ...open.entry, clientId: c.id })}>{c.note ? `${c.name} · ${c.note}` : c.name}</Chip>
                ))}
              </div>
            </div>
          )}
        />
      )}
    </main>
  );
}
