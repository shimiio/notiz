import type { Entry } from '../domain/types';
import { entryTitle, formatPrice } from '../format';
import { t } from '../i18n';

interface Props {
  entry: Entry;
  /** Client note, shown when several clients share the name. */
  note: string;
  today: string;
  /** Marked done a moment ago: draw the tick instead of just showing it. */
  justDone: boolean;
  onEdit: () => void;
  onDone: () => void;
  onRemember: () => void;
}

/** One line of the diary page. */
export function EntryCard({ entry, note, today, justDone, onEdit, onDone, onRemember }: Props) {
  const details = [entry.who && entry.service, note].filter(Boolean).join(' · ');
  const price = entry.price === null ? '' : formatPrice(entry.price);
  return (
    <li className="flex flex-wrap items-center gap-x-2 border-b-[1.5px] border-line">
      <button type="button" onClick={onEdit} className="flex min-h-16 min-w-0 flex-1 items-center gap-3 py-2 text-left active:bg-muted">
        <span className="w-12 shrink-0 font-extrabold">{entry.time}</span>
        <span className="min-w-0">
          <span className="block font-name text-name leading-tight font-semibold text-pen wrap-anywhere">{entryTitle(entry)}</span>
          {details && <span className="block text-sm text-soft wrap-anywhere">{details}</span>}
        </span>
      </button>
      {entry.done || entry.date > today ? (
        <span className={`flex shrink-0 items-center gap-1.5 font-bold ${entry.done ? 'text-done-ink' : 'text-soft'}`}>
          {entry.done && (
            <svg viewBox="0 0 28 24" className="h-6 w-7 fill-none stroke-current stroke-[2.6]" strokeLinecap="round" strokeLinejoin="round" role="img" aria-label={t.done}>
              <path d="M3 13.5 C5.5 15 7.5 17.5 9 20.5 C12 12.5 17.5 6 25.5 2.5" pathLength={1} className={justDone ? 'pen-tick' : ''} />
            </svg>
          )}
          {price}
        </span>
      ) : (
        <button type="button" onClick={onDone} className="min-h-11 shrink-0 rounded-xl border-[1.5px] border-accent bg-white px-3.5 text-[15px] font-bold text-accent">
          {t.done}{price && ` · ${price}`}
        </button>
      )}
      {!entry.clientId && (
        <button type="button" onClick={onRemember} className="-mt-2 min-h-11 basis-full pl-[3.75rem] text-left text-sm font-bold text-accent">
          + {t.remember}
        </button>
      )}
    </li>
  );
}
