export interface Client {
  id: string;
  name: string;
  /** Tells apart clients with the same name. */
  note: string;
}

export interface Entry {
  id: string;
  /** Local calendar day, YYYY-MM-DD. */
  date: string;
  /** Local wall-clock time, HH:MM. */
  time: string;
  who: string;
  service: string;
  /** Euro; null when not known yet. */
  price: number | null;
  done: boolean;
  clientId: string | null;
}
