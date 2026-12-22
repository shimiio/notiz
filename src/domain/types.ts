export interface Client {
  id: string;
  name: string;
  /** Tells apart clients with the same name. */
  note: string;
  phone: string;
  address: string;
}

export interface Entry {
  id: string;
  /** Local calendar day, YYYY-MM-DD. */
  date: string;
  /** Local wall-clock time, HH:MM. */
  time: string;
  who: string;
  service: string;
  /** Euro; null when not known yet. */
  price: number | null;
  done: boolean;
  clientId: string | null;
}

/** When to remind about a visit: at 18:00 the day before, 24 hours before, 2 hours before, or never. */
export const REMIND_OPTIONS = ['evening', 'day', 'twoHours', 'off'] as const;
export type Remind = (typeof REMIND_OPTIONS)[number];

export interface Settings {
  remind: Remind;
  /** Put the client's note into the reminder text. */
  noteInReminder: boolean;
  /** The first-run phone setup was finished. */
  setupDone: boolean;
  /** Day of the last backup, or of the first start when there was none yet. */
  backupDay: string;
}

export interface Data {
  clients: Client[];
  entries: Entry[];
  settings: Settings;
}

export const emptyData = (today: string): Data => ({
  clients: [],
  entries: [],
  settings: { remind: 'evening', noteInReminder: false, setupDone: false, backupDay: today },
});
