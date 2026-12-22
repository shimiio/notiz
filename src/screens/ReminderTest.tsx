import { useCallback, useEffect, useState } from 'react';
import { useBack } from '../back';
import { phone } from '../phone';
import { t } from '../i18n';
import { nextMornings } from '../domain/schedule';

const format = (d: Date) =>
  new Intl.DateTimeFormat('uk', { dateStyle: 'medium', timeStyle: 'medium' }).format(d);

const button = 'min-h-14 rounded-2xl bg-accent font-bold text-white active:opacity-80';

/** Temporary screen for checking that reminders survive on real phones. */
export function ReminderTest({ onBack }: { onBack: () => void }) {
  useBack(onBack);
  const [time, setTime] = useState('08:00');
  const [status, setStatus] = useState<Awaited<ReturnType<typeof phone.status>>>();
  const [error, setError] = useState('');

  const run = useCallback(async (action?: () => Promise<unknown>) => {
    try {
      setError('');
      await action?.();
      setStatus(await phone.status());
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }, []);

  useEffect(() => {
    const refresh = () => void run();
    refresh();
    document.addEventListener('visibilitychange', refresh);
    return () => document.removeEventListener('visibilitychange', refresh);
  }, [run]);

  const soon = () => {
    const at = new Date(Date.now() + 2 * 60_000);
    return phone.schedule([{ id: 1, title: t.soonTitle, body: t.plannedFor(format(at)), at }]);
  };

  const daily = () =>
    phone.schedule(
      nextMornings(new Date(), time, 7).map((at, i) => ({
        id: 100 + i,
        title: t.dailyTitle,
        body: t.plannedFor(format(at)),
        at,
        badge: 3,
      })),
    );

  return (
    <main className="flex min-h-dvh flex-col gap-3.5 bg-paper px-5 pt-[calc(env(safe-area-inset-top)+24px)] pb-[calc(env(safe-area-inset-bottom)+24px)] text-[17px] text-ink">
      <button className="min-h-11 self-start font-bold text-accent" onClick={onBack}>‹ {t.back}</button>
      <h1 className="text-2xl font-extrabold">{t.title}</h1>
      <p>{t.notifications}: {status?.notifications ? t.yes : t.no}</p>
      <p>{t.exact}: {status?.exact ? t.yes : t.no}</p>
      <button className={button} onClick={() => run(phone.allow)}>{t.allow}</button>
      <button className={button} onClick={() => run(soon)}>{t.soon}</button>
      <label className="flex items-center justify-between gap-3">
        {t.time}
        <input className="min-h-12 rounded-xl bg-white px-3" type="time" required value={time} onChange={(e) => e.target.value && setTime(e.target.value)} />
      </label>
      <button className={button} onClick={() => run(daily)}>{t.daily}</button>
      <button className="min-h-14 rounded-2xl bg-muted font-bold" onClick={() => run(phone.clear)}>{t.clear}</button>
      {error && <p className="font-bold text-accent">{t.error}: {error}</p>}
      <p>{t.pending}: {status?.pending.length ? '' : t.none}</p>
      <ul>{status?.pending.map((n) => <li key={n.id}>{n.body}</li>)}</ul>
    </main>
  );
}
