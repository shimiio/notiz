import { useEffect, useState } from 'react';
import { BottomNav, type Tab } from './components/BottomNav';
import { Clients } from './screens/Clients';
import { Diary } from './screens/Diary';
import { Money } from './screens/Money';
import { ReminderTest } from './screens/ReminderTest';
import { toKey } from './domain/dates';
import type { Client } from './domain/types';
import { fakeClients, fakeEntries } from './fakeData';

/** Today's date; updates when the app is reopened on another day. */
function useToday() {
  const [today, setToday] = useState(() => toKey(new Date()));
  useEffect(() => {
    const refresh = () => setToday(toKey(new Date()));
    document.addEventListener('visibilitychange', refresh);
    return () => document.removeEventListener('visibilitychange', refresh);
  }, []);
  return today;
}

export function App() {
  const today = useToday();
  const [tab, setTab] = useState<Tab>('diary');
  const [entries, setEntries] = useState(() => fakeEntries(today));
  const [clients, setClients] = useState(fakeClients);
  const [testing, setTesting] = useState(false);

  const saveClient = (client: Client) => {
    const old = clients.find((c) => c.id === client.id);
    setClients((all) => [...all.filter((c) => c.id !== client.id), client]);
    // Entries written under the old name follow the rename; "Оксана з сином" stays as typed.
    if (old && old.name !== client.name) {
      setEntries((all) => all.map((e) => (e.clientId === client.id && e.who === old.name ? { ...e, who: client.name } : e)));
    }
  };

  const removeClient = (id: string) => {
    setClients((all) => all.filter((c) => c.id !== id));
    setEntries((all) => all.map((e) => (e.clientId === id ? { ...e, clientId: null } : e)));
  };

  if (testing) return <ReminderTest onBack={() => setTesting(false)} />;
  return (
    <>
      {tab === 'diary' && (
        <Diary
          today={today}
          entries={entries}
          clients={clients}
          onSave={(entry) => setEntries((all) => [...all.filter((e) => e.id !== entry.id), entry])}
          onRemove={(id) => setEntries((all) => all.filter((e) => e.id !== id))}
          onSaveClient={saveClient}
          onOpenTest={() => setTesting(true)}
        />
      )}
      {tab === 'clients' && <Clients clients={clients} entries={entries} onSave={saveClient} onRemove={removeClient} />}
      {tab === 'money' && <Money entries={entries} today={today} />}
      <BottomNav tab={tab} onSelect={setTab} />
    </>
  );
}
