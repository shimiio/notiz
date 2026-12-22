import type { Entry } from '../domain/types';
import { formatPrice } from '../format';
import { t } from '../i18n';

interface Props {
  entry: Entry;
  /** Client note, shown when several clients share the name. */
  note: string;
  today: string;
  onEdit: () => void;
  onDone: () => void;
  onRemember: () => void;
}

export function EntryCard({ entry, note, today, onEdit, onDone, onRemember }: Props) {
  const color = entry.done ? 'bg-done' : entry.date < today ? 'bg-muted' : 'bg-white border-line';
  const details = [entry.service, note].filter(Boolean).join(' · ');
  const price = entry.price === null ? '' : formatPrice(entry.price);
  return (
    <li className={`flex flex-wrap items-center gap-x-2 rounded-2xl border-[1.5px] border-transparent pr-3 ${color}`}>
      <button type="button" onClick={onEdit} className="flex min-h-16 min-w-0 flex-1 items-center gap-3 py-2.5 pl-3.5 text-left">
        <span className="w-12 shrink-0 font-extrabold">{entry.time}</span>
        <span className="min-w-0">
          <span className="block font-bold wrap-anywhere">{entry.who}</span>
          {details && <span className="block text-sm text-soft wrap-anywhere">{details}</span>}
        </span>
      </button>
      {entry.done || entry.date > today ? (
        <span className={`shrink-0 font-bold ${entry.done ? 'text-done-ink' : 'text-soft'}`}>
          {entry.done && '✓ '}{price}
        </span>
      ) : (
        <button type="button" onClick={onDone} className="min-h-11 shrink-0 rounded-xl border-[1.5px] border-accent bg-white px-3.5 text-[15px] font-bold text-accent">
          {t.done}{price && ` · ${price}`}
        </button>
      )}
      {!entry.clientId && (
        <button type="button" onClick={onRemember} className="min-h-11 basis-full pb-1 pl-[4.6rem] text-left text-sm font-bold text-accent">
          + {t.remember}
        </button>
      )}
    </li>
  );
}
