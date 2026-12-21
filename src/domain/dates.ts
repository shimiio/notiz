const pad = (n: number) => String(n).padStart(2, '0');

export const toKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export function fromKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(key: string, days: number): string {
  const d = fromKey(key);
  return toKey(new Date(d.getFullYear(), d.getMonth(), d.getDate() + days));
}

/** First day of the month `offset` months away from the month of `key`. */
export function shiftMonth(key: string, offset: number): string {
  const d = fromKey(key);
  return toKey(new Date(d.getFullYear(), d.getMonth() + offset, 1));
}

/** Whole weeks, Monday first, covering the month of `key`. */
export function monthGrid(key: string): string[] {
  const first = shiftMonth(key, 0);
  const lead = (fromKey(first).getDay() + 6) % 7;
  const d = fromKey(first);
  const length = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  const cells = Math.ceil((lead + length) / 7) * 7;
  return Array.from({ length: cells }, (_, i) => addDays(first, i - lead));
}
