import { useCallback, useEffect, useState } from 'react';
import { goBack } from './back';
import { BottomNav, type Tab } from './components/BottomNav';
import type { Permissions } from './components/PhoneSetup';
import { Notice } from './components/ui';
import { backupDue, backupName, toBackup } from './domain/backup';
import { toKey } from './domain/dates';
import { greetingShown } from './domain/greeting';
import type { Client, Data, Settings as Options } from './domain/types';
import { greeting } from './greeting';
import { t } from './i18n';
import { phone } from './phone';
import { remindersFor } from './reminderText';
import { Clients } from './screens/Clients';
import { Diary } from './screens/Diary';
import { FirstRun } from './screens/FirstRun';
import { Money } from './screens/Money';
import { ReminderTest } from './screens/ReminderTest';
import { Settings } from './screens/Settings';
import { useDiary } from './useDiary';

/** Today's date and permissions, read again every time the app comes back to the screen. */
function usePhoneState() {
  const [today, setToday] = useState(() => toKey(new Date()));
  const [permissions, setPermissions] = useState<Permissions | null>(null);
  const refresh = useCallback(() => {
    setToday(toKey(new Date()));
    if (phone.isNative) void phone.permissions().then(setPermissions);
    else setPermissions({ notifications: true, exact: true });
  }, []);
  useEffect(() => {
    refresh();
    document.addEventListener('visibilitychange', refresh);
    return () => document.removeEventListener('visibilitychange', refresh);
  }, [refresh]);
  return { today, permissions, refresh };
}

const saveClient = (client: Client) => (data: Data): Data => {
  const old = data.clients.find((c) => c.id === client.id);
  return {
    ...data,
    clients: [...data.clients.filter((c) => c.id !== client.id), client],
    // Entries written under the old name follow the rename; "Оксана з сином" stays as typed.
    entries: data.entries.map((e) => (old && e.clientId === client.id && e.who === old.name && old.name !== client.name ? { ...e, who: client.name } : e)),
  };
};

const removeClient = (id: string) => (data: Data): Data => ({
  ...data,
  clients: data.clients.filter((c) => c.id !== id),
  entries: data.entries.map((e) => (e.clientId === id ? { ...e, clientId: null } : e)),
});

export function App() {
  const { today, permissions, refresh } = usePhoneState();
  const { data, error, change } = useDiary();
  const [tab, setTab] = useState<Tab>('diary');
  const [page, setPage] = useState<'settings' | 'test' | null>(null);
  const [syncError, setSyncError] = useState('');

  // Every screen opens from its top.
  useEffect(() => { window.scrollTo(0, 0); }, [tab, page]);

  const theme = data?.settings.theme;
  const names = data?.settings.names;
  useEffect(() => {
    if (theme) document.documentElement.dataset.theme = theme;
    if (names) document.documentElement.dataset.names = names;
  }, [theme, names]);

  const allowed = permissions?.notifications;
  useEffect(() => {
    if (!data || !allowed || !phone.isNative) return;
    phone.sync(remindersFor(data, new Date())).then(() => setSyncError(''), (e) => setSyncError(String(e?.message ?? e)));
    // `page`: the test screen can cancel everything, so set reminders again after it.
  }, [data, allowed, today, page]);

  useEffect(() => phone.onBack(() => {
    if (goBack()) return true;
    if (tab === 'diary') return false;
    setTab('diary');
    return true;
  }), [tab]);

  if (!data || !permissions) {
    return error ? <p role="alert" className="p-6 pt-20 font-bold text-accent">{t.notLoaded}: {error}</p> : null;
  }

  const setOptions = (options: Partial<Options>) => change((d) => ({ ...d, settings: { ...d.settings, ...options } }));

  const backup = () => {
    phone.shareFile(backupName(today), toBackup(data)).then(
      (shared) => { setSyncError(''); if (shared) setOptions({ backupDay: today }); },
      (e) => setSyncError(String(e?.message ?? e)),
    );
  };

  const alert = (error || syncError) && (
    <p role="alert" className="fixed inset-x-0 top-0 z-20 bg-accent px-5 pt-[calc(env(safe-area-inset-top)+12px)] pb-3 font-bold text-white">
      {error ? t.notSaved : t.error}: {error || syncError}
    </p>
  );

  if (phone.isNative && !data.settings.setupDone) {
    return <FirstRun permissions={permissions} onPermissions={refresh} onReady={() => setOptions({ setupDone: true })} />;
  }
  if (page === 'test') return <ReminderTest onBack={() => setPage('settings')} />;
  if (page === 'settings') {
    return (
      <>
      <Settings
        data={data} today={today} permissions={permissions} onPermissions={refresh} onOptions={setOptions}
        onRestore={(restored) => change((d) => ({ ...restored, settings: { ...restored.settings, setupDone: d.settings.setupDone } }))}
        onOpenTest={() => setPage('test')} onBack={() => setPage(null)} onBackup={backup}
      />
      {alert}
      </>
    );
  }

  return (
    <>
      {tab === 'diary' && (
        <Diary
          today={today}
          decorations={data.settings.decorations}
          greeting={greeting && greetingShown(greeting, today) ? greeting : null}
          entries={data.entries}
          clients={data.clients}
          onSave={(entry) => change((d) => ({ ...d, entries: [...d.entries.filter((e) => e.id !== entry.id), entry] }))}
          onRemove={(id) => change((d) => ({ ...d, entries: d.entries.filter((e) => e.id !== id) }))}
          onSaveClient={(client) => change(saveClient(client))}
          onOpenSettings={() => setPage('settings')}
        >
          {!permissions.notifications && <Notice text={t.notificationsOff} action={t.fix} onClick={() => void phone.allow().then(refresh)} />}
          {backupDue(data, today) && <Notice text={t.backupDue} action={t.makeBackup} onClick={backup} />}
        </Diary>
      )}
      {tab === 'clients' && (
        <Clients
          clients={data.clients} entries={data.entries}
          onSave={(client) => change(saveClient(client))} onRemove={(id) => change(removeClient(id))}
        />
      )}
      {tab === 'money' && <Money entries={data.entries} today={today} />}
      <BottomNav tab={tab} onSelect={setTab} />
      {alert}
    </>
  );
}
