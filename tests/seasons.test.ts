import { test } from 'node:test';
import assert from 'node:assert/strict';
import { easter, seasonOf } from '../src/domain/seasons.ts';

test('Easter by the Julian reckoning', () => {
  assert.deepEqual([2024, 2025, 2026, 2027, 2028].map(easter), ['2024-05-05', '2025-04-20', '2026-04-12', '2027-05-02', '2028-04-16']);
});

test('decorations appear around their days only', () => {
  const days = ['2026-12-14', '2026-12-15', '2027-01-07', '2027-01-08', '2027-03-08', '2027-04-24', '2027-04-25', '2027-05-03', '2027-05-04', '2027-08-24', '2027-10-15', '2027-11-01'];
  assert.deepEqual(days.map(seasonOf), [null, 'newYear', 'newYear', null, 'spring', null, 'easter', 'easter', null, 'sunflowers', 'autumn', null]);
});
