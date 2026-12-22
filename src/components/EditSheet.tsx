import { useState } from 'react';
import { parsePrice } from '../domain/diary';
import type { Client, Entry } from '../domain/types';
import { t } from '../i18n';
import { ContactLinks } from './ContactLinks';
import { Field, inputClass, PrimaryButton, Sheet } from './ui';

interface Props {
  entry: Entry;
  client?: Client;
  onSave: (entry: Entry) => void;
  onRemove: () => void;
  onClose: () => void;
}

/** Change, move to another day, un-mark or delete an entry. */
export function EditSheet({ entry, client, onSave, onRemove, onClose }: Props) {
  const [draft, setDraft] = useState(entry);
  const [priceText, setPriceText] = useState(entry.price === null ? '' : String(entry.price));
  const [sure, setSure] = useState(false);
  const set = (change: Partial<Entry>) => setDraft({ ...draft, ...change });

  const price = parsePrice(priceText);
  const who = draft.who.trim();
  const problem = !who ? t.needWho : price === undefined ? t.badPrice : null;

  const save = () => {
    if (problem || price === undefined) return;
    onSave({ ...draft, who, service: draft.service.trim(), price, clientId: who === entry.who ? entry.clientId : null });
  };

  return (
    <Sheet title={t.editEntry} onClose={onClose}>
      {client && <ContactLinks client={client} />}
      <form className="flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); save(); }}>
        <div className="flex gap-3">
          <Field label={t.date}>
            <input type="date" required className={inputClass} value={draft.date} onChange={(e) => e.target.value && set({ date: e.target.value })} />
          </Field>
          <Field label={t.timeField}>
            <input type="time" required className={inputClass} value={draft.time} onChange={(e) => e.target.value && set({ time: e.target.value })} />
          </Field>
        </div>
        <Field label={t.who}>
          <input className={inputClass} value={draft.who} onChange={(e) => set({ who: e.target.value })} />
        </Field>
        <div className="flex gap-3">
          <Field label={t.service}>
            <input className={inputClass} value={draft.service} onChange={(e) => set({ service: e.target.value })} />
          </Field>
          <Field label={t.price}>
            <input inputMode="decimal" className={inputClass} value={priceText} onChange={(e) => setPriceText(e.target.value)} />
          </Field>
        </div>
        <label className="flex min-h-11 items-center gap-3 font-bold">
          <input type="checkbox" className="size-6 accent-done-ink" checked={draft.done} onChange={(e) => set({ done: e.target.checked })} />
          {t.done}
        </label>
        <PrimaryButton type="submit" disabled={problem !== null}>{problem ?? t.save}</PrimaryButton>
      </form>
      <button
        type="button" onClick={() => (sure ? onRemove() : setSure(true))}
        className={`min-h-12 rounded-2xl font-bold ${sure ? 'bg-blush text-ink' : 'text-accent'}`}
      >
        {sure ? t.removeSure : t.remove}
      </button>
    </Sheet>
  );
}
