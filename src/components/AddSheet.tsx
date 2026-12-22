import { useState } from 'react';
import { addDays } from '../domain/dates';
import { lastVisit, suggestClients } from '../domain/diary';
import { newId } from '../domain/id';
import { parseQuickEntry, withTime } from '../domain/quickEntry';
import type { Client, Entry } from '../domain/types';
import { formatDay, formatPrice } from '../format';
import { t } from '../i18n';
import { Chip, inputClass, PrimaryButton, Sheet } from './ui';

const HOURS = Array.from({ length: 14 }, (_, i) => String(i + 7).padStart(2, '0'));
const MINUTES = ['00', '15', '30', '45'];

interface Props {
  day: string;
  today: string;
  entries: Entry[];
  clients: Client[];
  onSave: (entry: Entry) => void;
  onClose: () => void;
}

/** A new entry typed as one line, with the time also available as buttons. */
export function AddSheet({ day, today, entries, clients, onSave, onClose }: Props) {
  const [date, setDate] = useState(day);
  const [line, setLine] = useState('');
  const [client, setClient] = useState<Client | null>(null);

  const services = entries.map((e) => e.service);
  const parsed = parseQuickEntry(line, today, services);
  // Changing the name after picking a client drops the link to that client.
  const picked = client && client.name.toLowerCase() === parsed.who.toLowerCase() ? client : null;
  const last = picked ? lastVisit(entries, picked.id) : undefined;
  const service = parsed.service || last?.service || '';
  const price = parsed.price ?? last?.price ?? null;
  const [hour, minute] = parsed.time?.split(':') ?? [];
  const missing = !parsed.who ? t.needWho : !parsed.time ? t.needTime : null;

  // A day written in the line moves the date; the buttons above can still change it afterwards.
  const typeLine = (text: string) => {
    setLine(text);
    const written = parseQuickEntry(text, today, services).date;
    if (written && written !== parsed.date) setDate(written);
  };

  const pickClient = (c: Client) => {
    setClient(c);
    setLine([parsed.time, c.name, parsed.service, parsed.price].filter((x) => x !== null && x !== '').join(' ') + ' ');
  };

  const save = () => {
    if (!parsed.time || !parsed.who) return;
    onSave({
      id: newId(), date, time: parsed.time, who: parsed.who, service, price, done: false, clientId: picked?.id ?? null,
    });
  };

  return (
    <Sheet title={t.newEntry} onClose={onClose}>
      <div className="flex gap-2">
        <Chip active={date === today} onClick={() => setDate(today)}>{t.today}</Chip>
        <Chip active={date === addDays(today, 1)} onClick={() => setDate(addDays(today, 1))}>{t.tomorrow}</Chip>
        <input
          type="date" aria-label={t.date} required value={date} className={inputClass}
          onChange={(e) => e.target.value && setDate(e.target.value)}
        />
      </div>

      <form className="flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); save(); }}>
        <div>
          <input
            autoFocus aria-label={t.line} placeholder={t.lineExample} value={line} enterKeyHint="done" autoComplete="off"
            className={`${inputClass} min-h-16 text-xl! font-bold placeholder:font-normal placeholder:text-soft`}
            onChange={(e) => typeLine(e.target.value)}
          />
          {!picked && (
            <div className="mt-2 flex flex-wrap gap-2 empty:hidden">
              {suggestClients(clients, entries, parsed.who).map((c) => (
                <Chip key={c.id} onClick={() => pickClient(c)}>{c.note ? `${c.name} · ${c.note}` : c.name}</Chip>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-7 gap-1.5">
          {HOURS.map((h) => (
            <Chip key={h} active={h === hour} onClick={() => setLine(withTime(line, `${h}:00`, today))}>{h}</Chip>
          ))}
        </div>
        {hour && (
          <div className="grid grid-cols-4 gap-1.5">
            {MINUTES.map((m) => (
              <Chip key={m} active={m === minute} onClick={() => setLine(withTime(line, `${hour}:${m}`, today))}>:{m}</Chip>
            ))}
          </div>
        )}

        {/* Stays visible above the keyboard while the rest scrolls. */}
        <div className="sticky -bottom-5 -mx-5 -mb-5 flex flex-col gap-2 bg-white px-5 pt-2 pb-5">
          <div aria-live="polite" className="font-bold wrap-anywhere">
            <span className="text-sm font-semibold text-soft">{formatDay(date)}</span>
            <br />
            {[parsed.time, parsed.who, service, price !== null && formatPrice(price)].filter(Boolean).join(' · ') || '…'}
          </div>
          <PrimaryButton type="submit" disabled={missing !== null}>{missing ?? t.add}</PrimaryButton>
        </div>
      </form>
    </Sheet>
  );
}
