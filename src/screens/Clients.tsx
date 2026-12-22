import { useState } from 'react';
import { ClientSheet } from '../components/ClientSheet';
import { newId } from '../domain/id';
import { inputClass, PrimaryButton } from '../components/ui';
import { VisitList } from '../components/VisitList';
import { clientHistory, searchClients } from '../domain/diary';
import type { Client, Entry } from '../domain/types';
import { formatPrice, formatShortDay } from '../format';
import { t } from '../i18n';

interface Props {
  clients: Client[];
  entries: Entry[];
  onSave: (client: Client) => void;
  onRemove: (id: string) => void;
}

export function Clients({ clients, entries, onSave, onRemove }: Props) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<Client | null>(null);
  const isNew = open !== null && !clients.some((c) => c.id === open.id);
  const found = searchClients(clients, query);
  const history = open && clientHistory(entries, open.id);

  return (
    <main className="mx-auto min-h-dvh max-w-md px-5 pt-[calc(env(safe-area-inset-top)+20px)] pb-28">
      <h1 className="mb-4 text-2xl font-extrabold">{t.tabs.clients}</h1>
      <div className="mb-4">
        <PrimaryButton onClick={() => setOpen({ id: newId(), name: '', note: '', phone: '', address: '' })}>+ {t.newClient}</PrimaryButton>
      </div>
      {clients.length > 0 && (
        <input
          type="search" aria-label={t.search} placeholder={t.search} value={query} onChange={(e) => setQuery(e.target.value)}
          className={`${inputClass} mb-4 placeholder:text-soft`}
        />
      )}
      {found.length === 0 && (
        <p className="rounded-2xl border-[1.5px] border-dashed border-line p-5 text-center font-semibold text-soft">
          {clients.length ? t.notFound : t.noClients}
        </p>
      )}
      <ul className="flex flex-col gap-2">
        {found.map((c) => {
          const { visits, earned } = clientHistory(entries, c.id);
          return (
            <li key={c.id}>
              <button type="button" onClick={() => setOpen(c)} className="flex min-h-16 w-full items-center gap-3 rounded-2xl border-[1.5px] border-line bg-white px-3.5 py-3 text-left">
                <span className="min-w-0 flex-1 wrap-anywhere">
                  <span className="block font-bold">{c.name}</span>
                  {c.note && <span className="block text-sm text-soft">{c.note}</span>}
                  <span className="block text-sm text-soft">{visits[0] ? t.lastVisit(formatShortDay(visits[0].date)) : t.noVisits}</span>
                </span>
                {earned > 0 && <span className="shrink-0 font-extrabold">{formatPrice(earned)}</span>}
              </button>
            </li>
          );
        })}
      </ul>

      {open && history && (
        <ClientSheet
          key={open.id} title={isNew ? t.newClient : open.name} client={open} clients={clients} onClose={() => setOpen(null)}
          onSave={(c) => { onSave(c); setOpen(null); }}
          onRemove={isNew ? undefined : () => { onRemove(open.id); setOpen(null); }}
        >
          {history.visits.length > 0 && (
            <section>
              <h3 className="mb-2 flex justify-between font-extrabold">
                {t.history} <span>{t.earnedFrom}: {formatPrice(history.earned)}</span>
              </h3>
              <VisitList visits={history.visits} />
            </section>
          )}
        </ClientSheet>
      )}
    </main>
  );
}
