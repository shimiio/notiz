import type { Greeting } from './domain/greeting';

/**
 * A personal greeting built into the app. It lives in private/greeting.json, which git ignores:
 * { "date": "MM-DD", "title": "…", "text": "…" }. Without the file nothing is shown.
 */
const files = import.meta.glob<Greeting>('../private/greeting.json', { eager: true, import: 'default' });

export const greeting: Greeting | null = Object.values(files)[0] ?? null;
