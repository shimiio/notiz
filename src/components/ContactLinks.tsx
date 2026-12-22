import type { Client } from '../domain/types';
import { t } from '../i18n';

const link = 'flex min-h-12 flex-1 items-center justify-center rounded-2xl bg-done px-3 font-bold text-done-ink';

/** Links the phone opens in its own dialer and maps app. */
export function ContactLinks({ client }: { client: Client }) {
  if (!client.phone && !client.address) return null;
  return (
    <div className="flex shrink-0 gap-2">
      {client.phone && <a className={link} href={`tel:${client.phone.replace(/[^+\d]/g, '')}`}>{t.call}</a>}
      {client.address && <a className={link} href={`geo:0,0?q=${encodeURIComponent(client.address)}`}>{t.route}</a>}
    </div>
  );
}
