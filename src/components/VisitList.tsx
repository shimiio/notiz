import type { Entry } from '../domain/types';
import { entryTitle, formatPrice, formatShortDay } from '../format';
import { t } from '../i18n';

/** Finished visits. Names are hidden where the list belongs to one client. */
export function VisitList({ visits, showWho }: { visits: Entry[]; showWho?: boolean }) {
  return (
    <ul className="flex flex-col gap-2">
      {visits.map((v) => (
        <li key={v.id} className="flex min-h-12 items-center gap-3 rounded-2xl border-[1.5px] border-line bg-white px-3.5 py-2">
          <span className="w-16 shrink-0 text-sm font-bold text-soft">{formatShortDay(v.date)}</span>
          <span className="min-w-0 flex-1 wrap-anywhere">
            {showWho && <span className="block font-bold">{entryTitle(v)}</span>}
            <span className={showWho ? 'block text-sm text-soft' : 'font-bold'}>{showWho && !v.who ? '' : v.service}</span>
          </span>
          <span className="shrink-0 font-extrabold">{v.price === null ? t.withoutPrice : formatPrice(v.price)}</span>
        </li>
      ))}
    </ul>
  );
}
