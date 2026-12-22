import { addDays } from './domain/dates';
import { newId } from './domain/id';
import type { Client, Entry } from './domain/types';

/** Made-up people, for trying the screens before storage exists. */
export const fakeClients: Client[] = [
  { id: 'c1', name: 'Оксана', note: 'каре', phone: '+49 151 00000001', address: 'Hauptstraße 1, Musterdorf' },
  { id: 'c2', name: 'Ірина', note: 'блонд, з подругою Мартою', phone: '', address: '' },
  { id: 'c3', name: 'Ірина', note: 'довге, чубчик', phone: '', address: '' },
];

export function fakeEntries(today: string): Entry[] {
  const row = (
    day: number, time: string, who: string, service: string, price: number | null, done: boolean, clientId: string | null = null,
  ): Entry => ({ id: newId(), date: addDays(today, day), time, who, service, price, done, clientId });
  return [
    row(-9, '10:30', 'Ірина', 'фарбування', 40, true, 'c2'),
    row(-6, '11:00', 'Оксана', 'стрижка', 25, true, 'c1'),
    row(-4, '12:00', 'Ірина', 'чубчик', 15, true, 'c3'),
    row(-2, '14:00', 'Єгор', '', 20, false),
    row(0, '10:00', 'Оксана', 'стрижка', null, false, 'c1'),
    row(0, '15:30', 'Максим і Тимофій', '', 30, false),
    row(1, '11:00', 'Ірина', 'фарбування', 60, false, 'c2'),
    row(4, '16:00', 'Юля', 'фарбування', null, false),
  ];
}
