import { t } from './i18n';
import { fromKey } from './domain/dates';

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const monthName = new Intl.DateTimeFormat('uk', { month: 'long' });
const dayName = new Intl.DateTimeFormat('uk', { weekday: 'long', day: 'numeric', month: 'long' });
const shortDate = new Intl.DateTimeFormat('uk', { day: 'numeric', month: 'short' });
const euro = new Intl.NumberFormat('uk', { maximumFractionDigits: 2 });

export const formatMonth = (key: string) => `${capital(monthName.format(fromKey(key)))} ${key.slice(0, 4)}`;
export const formatDay = (key: string) => capital(dayName.format(fromKey(key)));
const weekday = new Intl.DateTimeFormat('uk', { weekday: 'long' });
export const formatWeekday = (key: string) => capital(weekday.format(fromKey(key)));
export const formatShortDay = (key: string) => shortDate.format(fromKey(key));
export const formatPrice = (price: number) => `${euro.format(price)} €`;

/** What to call an entry on screen: many are written without a name. */
export const entryTitle = ({ who, service }: { who: string; service: string }) => who || service || t.noName;
