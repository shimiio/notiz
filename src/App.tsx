import { useEffect, useState } from 'react';
import { Diary } from './screens/Diary';
import { ReminderTest } from './screens/ReminderTest';
import { toKey } from './domain/dates';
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
  const [entries, setEntries] = useState(() => fakeEntries(today));
  const [testing, setTesting] = useState(false);

  if (testing) return <ReminderTest onBack={() => setTesting(false)} />;
  return (
    <Diary
      today={today}
      entries={entries}
      clients={fakeClients}
      onSave={(entry) => setEntries((all) => [...all.filter((e) => e.id !== entry.id), entry])}
      onRemove={(id) => setEntries((all) => all.filter((e) => e.id !== id))}
      onOpenTest={() => setTesting(true)}
    />
  );
}
