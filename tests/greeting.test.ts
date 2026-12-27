import { test } from 'node:test';
import assert from 'node:assert/strict';
import { greetingShown, nextGreeting } from '../src/domain/greeting.ts';
import { toKey } from '../src/domain/dates.ts';

const g = (date: string) => ({ date, garland: 'birthday' as const, title: '', text: '' });

test('greeting stays for three days, also over New Year', () => {
  assert.deepEqual(['2027-05-09', '2027-05-10', '2027-05-12', '2027-05-13'].map((d) => greetingShown(g('05-10'), d)), [false, true, true, false]);
  assert.deepEqual(['2026-12-31', '2027-01-02', '2027-01-03'].map((d) => greetingShown(g('12-31'), d)), [true, true, false]);
});

test('greeting arrives at 9:00, then a year later', () => {
  const next = (now: Date) => { const d = nextGreeting(g('05-10'), now); return `${toKey(d)} ${d.getHours()}`; };
  assert.equal(next(new Date(2027, 4, 10, 8, 59)), '2027-05-10 9');
  assert.equal(next(new Date(2027, 4, 10, 9, 0)), '2028-05-10 9');
});
