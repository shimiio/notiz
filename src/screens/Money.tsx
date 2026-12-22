import { useState } from 'react';
import { VisitList } from '../components/VisitList';
import { shiftMonth } from '../domain/dates';
import { monthMoney } from '../domain/diary';
import type { Entry } from '../domain/types';
import { formatMonth, formatPrice } from '../format';
import { t } from '../i18n';

const roundButton = 'size-11 rounded-full text-2xl active:bg-muted';

export function Money({ entries, today }: { entries: Entry[]; today: string }) {
  const [month, setMonth] = useState(today);
  const { visits, earned, expected } = monthMoney(entries, month, today);

  return (
    <main className="mx-auto min-h-dvh max-w-md px-5 pt-[calc(env(safe-area-inset-top)+16px)] pb-28">
      <header className="mb-3 flex items-center justify-between">
        <h1 className="text-2xl font-extrabold">{formatMonth(month)}</h1>
        <div className="-mr-3 flex">
          <button type="button" aria-label={t.prevMonth} onClick={() => setMonth(shiftMonth(month, -1))} className={roundButton}>‹</button>
          <button type="button" aria-label={t.nextMonth} onClick={() => setMonth(shiftMonth(month, 1))} className={roundButton}>›</button>
        </div>
      </header>

      <section className="mb-5 rounded-3xl bg-ink p-5 text-paper">
        <div className="text-sm font-semibold text-line">{t.earnedMonth}</div>
        <div className="mt-1 text-5xl font-extrabold">{formatPrice(earned)}</div>
        <dl className="mt-4 flex gap-8">
          <div>
            <dt className="text-sm font-semibold text-line">{t.visits}</dt>
            <dd className="text-lg font-extrabold">{visits.length}</dd>
          </div>
          {expected > 0 && (
            <div>
              <dt className="text-sm font-semibold text-line">{t.expected}</dt>
              <dd className="text-lg font-extrabold">{formatPrice(expected)}</dd>
            </div>
          )}
        </dl>
      </section>

      {visits.length > 0 ? <VisitList visits={visits} showWho /> : <p className="text-center font-semibold text-soft">{t.noMoney}</p>}
    </main>
  );
}
