import type { Greeting } from '../domain/greeting';

export function GreetingCard({ greeting }: { greeting: Greeting }) {
  return (
    <section className="rounded-2xl border-2 border-accent bg-white px-5 py-4 text-center">
      <h2 className="font-name text-3xl leading-tight font-semibold text-accent">{greeting.title}</h2>
      <p className="mt-1.5 font-name text-name leading-tight whitespace-pre-line text-pen">{greeting.text}</p>
    </section>
  );
}
