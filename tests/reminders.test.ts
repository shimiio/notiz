import { test } from 'node:test';
import assert from 'node:assert/strict';
import { planReminders } from '../src/domain/reminders.ts';
import { backupDue, parseBackup, toBackup } from '../src/domain/backup.ts';
import { emptyData, type Data, type Entry, type Remind } from '../src/domain/types.ts';

const entry = (e: Partial<Entry>): Entry => ({
  id: 'e1', date: '2026-12-23', time: '11:00', who: 'Оксана', service: 'стрижка', price: 25, done: false, clientId: null, ...e,
});
const data = (entries: Entry[], remind: Remind = 'evening'): Data => {
  const d = emptyData('2026-12-20');
  return { ...d, entries, settings: { ...d.settings, remind } };
};
const now = new Date(2026, 11, 22, 12, 0);
const show = (d: Date) => `${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
const plan = (d: Data, at = now) => planReminders(d, at).map((p) => `${p.kind} ${show(p.at)}`);

test('evening before plus a morning summary', () => {
  assert.deepEqual(plan(data([entry({})])), ['visit 12/22 18:00', 'morning 12/23 8:00']);
});

test('other reminder times', () => {
  assert.deepEqual(plan(data([entry({ time: '13:00' })], 'day')), ['visit 12/22 13:00', 'morning 12/23 8:00']);
  assert.deepEqual(plan(data([entry({})], 'twoHours')), ['morning 12/23 8:00', 'visit 12/23 9:00']);
  assert.deepEqual(plan(data([entry({})], 'off')), ['morning 12/23 8:00']);
});

test('two hours before an early visit can fall on the previous day', () => {
  const [visit] = planReminders(data([entry({ time: '01:00' })], 'twoHours'), now);
  assert.ok(visit.kind === 'visit' && !visit.sameDay && show(visit.at) === '12/22 23:00');
});

test('nothing for finished visits or moments already gone', () => {
  assert.deepEqual(plan(data([entry({ done: true }), entry({ id: 'e2', date: '2026-12-22' })])), []);
  assert.deepEqual(plan(data([entry({})]), new Date(2026, 11, 22, 18, 0)), ['morning 12/23 8:00']);
});

test('one summary per day, in order of time', () => {
  const list = planReminders(data([entry({ time: '15:00' }), entry({ id: 'e2', time: '09:00' })], 'off'), now);
  assert.equal(list.length, 1);
  assert.ok(list[0].kind === 'morning' && list[0].entries.map((e) => e.time).join() === '09:00,15:00');
});

test('ids are stable, distinct and fit into an Android int', () => {
  const many = Array.from({ length: 200 }, (_, i) => entry({ id: `id-${i}` }));
  const ids = planReminders(data(many), now).map((p) => p.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(ids.every((id) => Number.isInteger(id) && id > 1000 && id < 2 ** 31));
  assert.deepEqual(planReminders(data(many), now).map((p) => p.id), ids);
});

test('stays under the Android alarm limit, keeping the soonest', () => {
  const many = Array.from({ length: 900 }, (_, i) => entry({ id: `id-${i}`, date: i < 450 ? '2027-02-01' : '2026-12-24' }));
  const list = planReminders(data(many), now);
  assert.ok(list.length < 500 && list.every((p) => show(p.at).startsWith('12/2')));
});

test('note appears only when asked for', () => {
  const d = data([entry({ clientId: 'c' })]);
  d.clients = [{ id: 'c', name: 'Оксана', note: 'каре', phone: '', address: '' }];
  const note = (x: Data) => planReminders(x, now).map((p) => (p.kind === 'visit' ? p.note : null))[0];
  assert.equal(note(d), '');
  assert.equal(note({ ...d, settings: { ...d.settings, noteInReminder: true } }), 'каре');
});

test('backup survives the round trip', () => {
  const d = data([entry({ clientId: 'c', price: null }), entry({ id: 'e2', who: "Мар'яна", price: 22.5, done: true })], 'twoHours');
  d.clients = [{ id: 'c', name: 'Оксана', note: 'каре', phone: '+49 1', address: 'Hauptstr. 1' }];
  const back = parseBackup(toBackup(d), '2026-12-22');
  assert.deepEqual(back, { ...d, settings: { ...d.settings, backupDay: '2026-12-22' } });
});

test('damaged or foreign files are refused', () => {
  const good = JSON.parse(toBackup(data([entry({})])));
  const files = [
    '', '{}', '[]', '{"app":"other"}',
    JSON.stringify({ ...good, version: 2 }),
    JSON.stringify({ ...good, entries: undefined }),
    ...[{ date: '2026-02-30' }, { time: '25:00' }, { who: undefined }, { price: '5' }, { id: 7 }].map((change) =>
      JSON.stringify({ ...good, entries: [{ ...good.entries[0], ...change }] })),
    JSON.stringify({ ...good, entries: [good.entries[0], good.entries[0]] }),
  ];
  for (const file of files) assert.throws(() => parseBackup(file, '2026-12-22'), file);
});

test('a link to a client missing from the file is dropped', () => {
  assert.equal(parseBackup(toBackup(data([entry({ clientId: 'gone' })])), '2026-12-22').entries[0].clientId, null);
});

test('backup nudge after a week, only when there are entries', () => {
  assert.equal(backupDue(data([entry({})]), '2026-12-26'), false);
  assert.equal(backupDue(data([entry({})]), '2026-12-27'), true);
  assert.equal(backupDue(data([]), '2027-01-27'), false);
});

test('an entry without a name survives backup and restore', () => {
  const saved = data([entry({ who: '', service: '' })]);
  assert.deepEqual(parseBackup(toBackup(saved), '2026-12-22').entries, saved.entries);
});
