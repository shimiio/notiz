/**
 * Where the diary is kept. On the phone it is an SQLite file inside the app's private folder,
 * in the browser (development only) it is localStorage filled with made-up data.
 */
import { Capacitor } from '@capacitor/core';
import { CapacitorSQLite, SQLiteConnection, type SQLiteDBConnection } from '@capacitor-community/sqlite';
import { toKey } from './domain/dates';
import { emptyData, type Client, type Data, type Entry } from './domain/types';
import { fakeClients, fakeEntries } from './fakeData';

interface Storage {
  load(): Promise<Data>;
  /** Writes what differs between the two, all of it or nothing. */
  save(before: Data, after: Data): Promise<void>;
}

const DB = 'notiz';

/** To change the tables later, add a step here with the next number. Never edit a released step. */
const UPGRADES = [
  {
    toVersion: 1,
    statements: [
      `CREATE TABLE clients (
        id TEXT PRIMARY KEY NOT NULL, name TEXT NOT NULL, note TEXT NOT NULL,
        phone TEXT NOT NULL, address TEXT NOT NULL);`,
      `CREATE TABLE entries (
        id TEXT PRIMARY KEY NOT NULL, date TEXT NOT NULL, time TEXT NOT NULL, who TEXT NOT NULL,
        service TEXT NOT NULL, price REAL, done INTEGER NOT NULL, client_id TEXT);`,
      'CREATE TABLE settings (id INTEGER PRIMARY KEY NOT NULL, json TEXT NOT NULL);',
    ],
  },
];

async function connect(): Promise<SQLiteDBConnection> {
  const sqlite = new SQLiteConnection(CapacitorSQLite);
  // Closes connections left over from before a page reload.
  await sqlite.checkConnectionsConsistency().catch(() => undefined);
  await sqlite.addUpgradeStatement(DB, UPGRADES);
  const db = await sqlite.createConnection(DB, false, 'no-encryption', UPGRADES.length, false);
  await db.open();
  return db;
}

type Statement = { statement: string; values: (string | number | null)[] };

function diff<T extends { id: string }>(before: T[], after: T[], table: string, put: (item: T) => Statement): Statement[] {
  const old = new Map(before.map((x) => [x.id, x]));
  const kept = new Set(after.map((x) => x.id));
  return [
    ...before.filter((x) => !kept.has(x.id)).map((x) => ({ statement: `DELETE FROM ${table} WHERE id = ?;`, values: [x.id] })),
    ...after.filter((x) => old.get(x.id) !== x).map(put),
  ];
}

const putClient = (c: Client): Statement => ({
  statement: 'INSERT OR REPLACE INTO clients (id, name, note, phone, address) VALUES (?, ?, ?, ?, ?);',
  values: [c.id, c.name, c.note, c.phone, c.address],
});

const putEntry = (e: Entry): Statement => ({
  statement: 'INSERT OR REPLACE INTO entries (id, date, time, who, service, price, done, client_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?);',
  values: [e.id, e.date, e.time, e.who, e.service, e.price, e.done ? 1 : 0, e.clientId],
});

function sqliteStorage(): Storage {
  const connection = connect();
  return {
    async load() {
      const db = await connection;
      const rows = async (sql: string) => (await db.query(sql)).values ?? [];
      const base = emptyData(toKey(new Date()));
      const [saved] = await rows('SELECT json FROM settings WHERE id = 1;');
      const clients: Client[] = await rows('SELECT id, name, note, phone, address FROM clients;');
      const entries = (await rows('SELECT * FROM entries;')).map(({ client_id, done, ...e }) => ({
        ...e, price: e.price ?? null, done: done === 1, clientId: client_id ?? null,
      })) as Entry[];
      return { clients, entries, settings: { ...base.settings, ...(saved ? JSON.parse(saved.json) : {}) } };
    },
    async save(before, after) {
      const db = await connection;
      const set = [
        ...diff(before.clients, after.clients, 'clients', putClient),
        ...diff(before.entries, after.entries, 'entries', putEntry),
      ];
      if (before.settings !== after.settings) {
        set.push({ statement: 'INSERT OR REPLACE INTO settings (id, json) VALUES (?, ?);', values: [1, JSON.stringify(after.settings)] });
      }
      if (set.length > 0) await db.executeSet(set, true);
    },
  };
}

function browserStorage(): Storage {
  return {
    async load() {
      const today = toKey(new Date());
      const saved = localStorage.getItem(DB);
      if (saved) {
        const data = JSON.parse(saved) as Data;
        return { ...data, settings: { ...emptyData(today).settings, ...data.settings } };
      }
      return { ...emptyData(today), clients: fakeClients, entries: fakeEntries(today) };
    },
    async save(_, after) {
      localStorage.setItem(DB, JSON.stringify(after));
    },
  };
}

export const storage: Storage = Capacitor.isNativePlatform() ? sqliteStorage() : browserStorage();
