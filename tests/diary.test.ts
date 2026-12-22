import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addDays, monthGrid, shiftMonth } from '../src/domain/dates.ts';
import { parseQuickEntry, withTime } from '../src/domain/quickEntry.ts';
import { clientHistory, expectedPrice, monthMoney, needsNote, parsePrice, searchClients, suggestClients, unconfirmed } from '../src/domain/diary.ts';
import type { Entry } from '../src/domain/types.ts';

const parsed = (line: string) => {
  const { time, who, service, price } = parseQuickEntry(line, '2026-12-22');
  return [time, who, service, price];
};

test('reads lines written like the paper diary', () => {
  assert.deepEqual(parsed('10,00 + Ніна 100'), ['10:00', 'Ніна', '', 100]);
  assert.deepEqual(parsed('15.00 Єгор 200'), ['15:00', 'Єгор', '', 200]);
  assert.deepEqual(parsed('16.00 Юля фарбув 600'), ['16:00', 'Юля', 'фарбув', 600]);
});

test('accepts other orders and spellings', () => {
  assert.deepEqual(parsed('9 Оксана'), ['09:00', 'Оксана', '', null]);
  assert.deepEqual(parsed('Юля 16:30 стрижка 25€'), ['16:30', 'Юля', 'стрижка', 25]);
  assert.deepEqual(parsed('11:00 Максим і Тимофій 30 євро'), ['11:00', 'Максим і Тимофій', '', 30]);
  assert.deepEqual(parsed('12:00 Оксана Петрівна 22,50'), ['12:00', 'Оксана Петрівна', '', 22.5]);
});

test('does not invent a time or a price', () => {
  assert.deepEqual(parsed(''), [null, '', '', null]);
  assert.deepEqual(parsed('Юля 60'), [null, 'Юля', '', 60]);
  assert.deepEqual(parsed('25:00 Юля'), [null, '25:00 Юля', '', null]);
  assert.deepEqual(parsed('16'), ['16:00', '', '', null]);
});

test('understands a day written in the line', () => {
  const day = (line: string, today = '2026-12-22') => {
    const { date, time, who, price } = parseQuickEntry(line, today);
    return [date, time, who, price];
  };
  assert.deepEqual(day('23.12 16.00 Юля 60'), ['2026-12-23', '16:00', 'Юля', 60]);
  assert.deepEqual(day('16:00 23.12 Юля'), ['2026-12-23', '16:00', 'Юля', null]);
  assert.deepEqual(day('23.12 16 Юля'), ['2026-12-23', '16:00', 'Юля', null]);
  assert.deepEqual(day('23.12 стрижка'), ['2026-12-23', null, 'стрижка', null]);
  assert.deepEqual(day('23.12.2026 9:30 Юля'), ['2026-12-23', '09:30', 'Юля', null]);
  assert.deepEqual(day('5 січня 11 Юля 25'), ['2027-01-05', '11:00', 'Юля', 25]);
  assert.deepEqual(day('завтра 11:00 Юля'), ['2026-12-23', '11:00', 'Юля', null]);
  assert.deepEqual(day('05.01 11.00 Юля'), ['2027-01-05', '11:00', 'Юля', null]);
});

test('does not mistake times and prices for days', () => {
  assert.deepEqual(parseQuickEntry('10.10 Юля', '2026-12-22').time, '10:10');
  assert.deepEqual(parseQuickEntry('10:12 Юля', '2026-12-22').time, '10:12');
  assert.deepEqual(parsed('16.00 Юля 20.10'), ['16:00', 'Юля', '', 20.1]);
  assert.equal(parseQuickEntry('16.00 Юля 20.10', '2026-12-22').date, null);
  assert.equal(parseQuickEntry('31.02 Юля', '2026-12-22').date, null);
});

test('service before the name', () => {
  assert.deepEqual(parsed('16 стрижка Юля 25'), ['16:00', 'Юля', 'стрижка', 25]);
  assert.deepEqual(parsed('16 стрижка і фарбування Юля'), ['16:00', 'Юля', 'стрижка і фарбування', null]);
  assert.deepEqual(parsed('16 стрижка 25'), ['16:00', 'стрижка', '', 25]);
});

test('learns services used before', () => {
  assert.equal(parseQuickEntry('10:00 Юля ботокс', '2026-12-22', ['ботокс']).service, 'ботокс');
});

test('picking a time replaces the typed one and keeps the price', () => {
  assert.equal(withTime('Юля 60', '16:00', '2026-12-22'), '16:00 Юля 60 ');
  assert.equal(withTime('15.00 Юля 60', '16:00', '2026-12-22'), '16:00 Юля 60 ');
});

test('month grid starts on Monday and covers the month', () => {
  const dec = monthGrid('2026-12-22');
  assert.equal(dec[0], '2026-11-30');
  assert.equal(dec.at(-1), '2027-01-03');
  assert.equal(monthGrid('2027-02-10').length, 28);
  assert.equal(shiftMonth('2027-01-31', 1), '2027-02-01');
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
});

const entry = (e: Partial<Entry>): Entry => ({
  id: 'x', date: '2026-12-01', time: '10:00', who: 'Ірина', service: '', price: null, done: false, clientId: null, ...e,
});

test('offers the price of the last finished visit', () => {
  const past = [
    entry({ clientId: 'a', done: true, price: 20 }),
    entry({ clientId: 'a', done: true, price: 25, date: '2026-12-05' }),
    entry({ clientId: 'a', price: 99, date: '2026-12-09' }),
  ];
  assert.equal(expectedPrice(entry({ clientId: 'a' }), past), 25);
  assert.equal(expectedPrice(entry({ clientId: 'a', price: 0 }), past), 0);
  assert.equal(expectedPrice(entry({}), past), null);
});

test('keeps same-named clients apart', () => {
  const clients = [{ id: 'a', name: 'Ірина', note: '1' }, { id: 'b', name: 'Ірина', note: '2' }];
  assert.deepEqual(suggestClients(clients, [entry({ clientId: 'b', done: true })], 'ір').map((c) => c.id), ['b', 'a']);
  assert.deepEqual(suggestClients(clients, [], ''), []);
});

test('unconfirmed visits are only those before today', () => {
  const list = [entry({ date: '2026-12-02' }), entry({ date: '2026-12-03' }), entry({ done: true })];
  assert.deepEqual(unconfirmed(list, '2026-12-03').map((e) => e.date), ['2026-12-02']);
});

test('price text', () => {
  assert.deepEqual(['', '25', '22,5', 'abc', '-5'].map(parsePrice), [null, 25, 22.5, undefined, undefined]);
});

test('month money counts only finished visits as earned', () => {
  const list = [
    entry({ date: '2026-12-01', done: true, price: 25 }),
    entry({ date: '2026-12-03', done: true, price: null }),
    entry({ date: '2026-12-04', price: 99 }),
    entry({ date: '2026-12-20', price: 40 }),
    entry({ date: '2026-11-30', done: true, price: 70 }),
  ];
  const { visits, earned, expected } = monthMoney(list, '2026-12-15', '2026-12-10');
  assert.deepEqual([visits.map((v) => v.date), earned, expected], [['2026-12-03', '2026-12-01'], 25, 40]);
});

test('client history ignores planned visits and namesakes', () => {
  const list = [
    entry({ clientId: 'a', done: true, price: 20 }),
    entry({ clientId: 'a', price: 50 }),
    entry({ clientId: 'b', done: true, price: 30 }),
  ];
  const { visits, earned } = clientHistory(list, 'a');
  assert.deepEqual([visits.length, earned], [1, 20]);
});

test('a namesake needs a different note', () => {
  const clients = [{ id: 'a', name: 'Ірина', note: 'блонд' }];
  const check = (name: string, note: string, id = 'b') => needsNote(clients, { id, name, note });
  assert.deepEqual([check('ірина ', ''), check('Ірина', 'Блонд'), check('Ірина', 'довге'), check('Юля', '')], [true, true, false, false]);
  assert.equal(check('Ірина', '', 'a'), false);
  assert.deepEqual(searchClients(clients, 'бло').length, 1);
});

test('clients are suggested by description and note, names first', () => {
  const c = (id: string, name: string, note = '') => ({ id, name, note, phone: '', address: '' });
  const list = [c('1', 'Юля', 'з собакою'), c('2', 'блондинка з 3 поверху'), c('3', 'Собакар')];
  const ids = (q: string) => suggestClients(list, [], q).map((x) => x.id);
  assert.deepEqual([ids('собак'), ids('поверх'), ids('блонд пов'), ids('з'), ids('Юля')], [['3', '1'], ['2'], ['2'], [], ['1']]);
});
