import { useState } from 'react';
import { t } from '../i18n';
import { phone } from '../phone';

export interface Permissions {
  notifications: boolean;
  exact: boolean;
}

interface Props {
  permissions: Permissions;
  /** Called after a system dialog closes, to read the permissions again. */
  onChanged: () => void;
}

/** Steps that keep reminders alive on Xiaomi and similar phones. */
export function PhoneSetup({ permissions, onChanged }: Props) {
  const [error, setError] = useState('');
  const run = (action: () => Promise<void>) => () =>
    action().then(() => { setError(''); onChanged(); }, (e) => setError(String(e?.message ?? e)));

  const steps = [
    { title: t.stepNotifications, how: '', done: permissions.notifications, act: () => phone.allow() },
    // Granted by itself on Android 13 and newer.
    ...(permissions.exact ? [] : [{ title: t.stepExact, how: '', done: false, act: () => phone.allowExact() }]),
    { title: t.stepAutostart, how: t.stepAutostartHow, done: false, act: () => phone.openSettings('autostart') },
    { title: t.stepBattery, how: t.stepBatteryHow, done: false, act: () => phone.openSettings('battery') },
  ];
  return (
    <div className="flex flex-col gap-2">
      <ol className="flex flex-col gap-2">
        {steps.map((s, i) => (
          <li key={s.title} className="flex min-h-16 items-center gap-3 rounded-2xl border-[1.5px] border-line bg-white p-3">
            <span className="w-5 shrink-0 text-center font-extrabold text-soft">{i + 1}</span>
            <span className="min-w-0 flex-1">
              <span className="block font-bold">{s.title}</span>
              {s.how && <span className="block text-sm text-soft">{s.how}</span>}
            </span>
            {s.done ? (
              <span className="shrink-0 px-3 text-xl font-bold text-done-ink">✓</span>
            ) : (
              <button type="button" onClick={run(s.act)} className="min-h-11 shrink-0 rounded-xl bg-accent px-3.5 font-bold text-white">{t.open}</button>
            )}
          </li>
        ))}
      </ol>
      {error && <p role="alert" className="font-bold text-accent">{t.error}: {error}</p>}
    </div>
  );
}
