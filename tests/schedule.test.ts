import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nextMornings } from '../src/domain/schedule.ts';

const show = (d: Date) => [d.getFullYear(), d.getMonth() + 1, d.getDate(), d.getHours(), d.getMinutes()].join('-');

test('starts today when the time is still ahead', () => {
  assert.equal(show(nextMornings(new Date(2026, 11, 21, 7, 59), '08:00', 1)[0]), '2026-12-21-8-0');
});

test('starts tomorrow when the time has passed or is right now', () => {
  assert.equal(show(nextMornings(new Date(2026, 11, 21, 8, 0), '08:00', 1)[0]), '2026-12-22-8-0');
});

test('crosses the year boundary', () => {
  const days = nextMornings(new Date(2026, 11, 30, 20, 0), '08:00', 3).map(show);
  assert.deepEqual(days, ['2026-12-31-8-0', '2027-1-1-8-0', '2027-1-2-8-0']);
});

test('stays at 08:00 across both clock changes', () => {
  for (const start of [new Date(2027, 2, 26, 9, 0), new Date(2027, 9, 29, 9, 0)]) {
    const days = nextMornings(start, '08:00', 4);
    assert.ok(days.every((d) => d.getHours() === 8 && d.getMinutes() === 0));
    const gaps = days.slice(1).map((d, i) => (d.getTime() - days[i].getTime()) / 3_600_000);
    assert.ok(gaps.some((h) => h !== 24), 'the test zone must have a clock change');
  }
});
