import { useState, type ReactNode } from 'react';
import { needsNote } from '../domain/diary';
import type { Client } from '../domain/types';
import { t } from '../i18n';
import { ContactLinks } from './ContactLinks';
import { Field, inputClass, PrimaryButton, Sheet } from './ui';

interface Props {
  title: string;
  client: Client;
  clients: Client[];
  onSave: (client: Client) => void;
  /** Present only for a client that is already remembered. */
  onRemove?: () => void;
  onClose: () => void;
  /** Shown above the form. */
  top?: ReactNode;
  children?: ReactNode;
}

/** Name and note of a client, both for remembering a new one and changing an old one. */
export function ClientSheet({ title, client, clients, onSave, onRemove, onClose, top, children }: Props) {
  const [draft, setDraft] = useState(client);
  const [sure, setSure] = useState(false);
  const problem = !draft.name.trim() ? t.needName : needsNote(clients, draft) ? t.needNote : null;

  return (
    <Sheet title={title} onClose={onClose}>
      {top}
      <ContactLinks client={client} />
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (!problem) onSave({ ...draft, name: draft.name.trim(), note: draft.note.trim(), phone: draft.phone.trim(), address: draft.address.trim() });
        }}
      >
        <Field label={t.clientName}>
          <input className={inputClass} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
        </Field>
        <Field label={t.clientNote}>
          <input
            className={`${inputClass} placeholder:text-soft`} placeholder={t.clientNoteExample} value={draft.note}
            onChange={(e) => setDraft({ ...draft, note: e.target.value })}
          />
        </Field>
        <Field label={t.phone}>
          <input type="tel" className={inputClass} value={draft.phone} onChange={(e) => setDraft({ ...draft, phone: e.target.value })} />
        </Field>
        <Field label={t.address}>
          <input className={inputClass} value={draft.address} onChange={(e) => setDraft({ ...draft, address: e.target.value })} />
        </Field>
        <PrimaryButton type="submit" disabled={problem !== null}>{problem ?? t.save}</PrimaryButton>
      </form>
      {children}
      {onRemove && (
        <button
          type="button" onClick={() => (sure ? onRemove() : setSure(true))}
          className={`min-h-12 shrink-0 rounded-2xl font-bold ${sure ? 'bg-blush text-ink' : 'text-accent'}`}
        >
          {sure ? t.removeClientSure : t.removeClient}
        </button>
      )}
    </Sheet>
  );
}
