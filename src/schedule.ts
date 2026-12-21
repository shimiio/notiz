/** The next `count` local wall-clock occurrences of "HH:MM" strictly after `now`. */
export function nextMornings(now: Date, time: string, count: number): Date[] {
  const [hour, minute] = time.split(':').map(Number);
  const at = (offset: number) =>
    new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset, hour, minute);
  const first = at(0) > now ? 0 : 1;
  return Array.from({ length: count }, (_, i) => at(first + i));
}
