import type { Greeting } from './domain/greeting';

/**
 * Personal greetings built into the app. They live in private/greetings.json, which git ignores:
 * [{ "date": "MM-DD", "garland": "birthday", "title": "…", "text": "…" }]. Without the file nothing is shown.
 */
const files = import.meta.glob<Greeting[]>('../private/greetings.json', { eager: true, import: 'default' });

export const greetings: Greeting[] = Object.values(files)[0] ?? [];
