import { useRef, useState, type ReactNode } from 'react';
import { useBack } from '../back';
import { PhoneSetup, type Permissions } from '../components/PhoneSetup';
import { PrimaryButton, Sheet } from '../components/ui';
import { backupName, parseBackup, toBackup } from '../domain/backup';
import { REMIND_OPTIONS, type Data, type Settings as Options } from '../domain/types';
import { t } from '../i18n';
import { phone } from '../phone';

interface Props {
  data: Data;
  today: string;
  permissions: Permissions;
  onPermissions: () => void;
  onOptions: (change: Partial<Options>) => void;
  onRestore: (data: Data) => void;
  onOpenTest: () => void;
  onBack: () => void;
}

const plainButton = 'min-h-14 w-full rounded-2xl bg-muted font-bold';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-lg font-extrabold">{title}</h2>
      {children}
    </section>
  );
}

export function Settings({ data, today, permissions, onPermissions, onOptions, onRestore, onOpenTest, onBack }: Props) {
  useBack(onBack);
  const file = useRef<HTMLInputElement>(null);
  const [found, setFound] = useState<Data | null>(null);
  const [message, setMessage] = useState('');
  const { settings } = data;

  const backup = async () => {
    try {
      setMessage('');
      if (await phone.shareFile(backupName(today), toBackup(data))) onOptions({ backupDay: today });
    } catch (e) {
      setMessage(`${t.error}: ${e instanceof Error ? e.message : e}`);
    }
  };

  const readFile = async (picked: File | undefined) => {
    if (!picked) return;
    setMessage('');
    try {
      setFound(parseBackup(await picked.text(), today));
    } catch {
      setMessage(t.badBackup);
    }
  };

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-7 px-5 pt-[calc(env(safe-area-inset-top)+16px)] pb-[calc(env(safe-area-inset-bottom)+32px)]">
      <header>
        <button type="button" onClick={onBack} className="min-h-11 font-bold text-accent">‹ {t.back}</button>
        <h1 className="text-2xl font-extrabold">{t.settings}</h1>
      </header>

      <Section title={t.remindTitle}>
        <div className="flex flex-col rounded-2xl border-[1.5px] border-line bg-white px-4 py-1">
          {REMIND_OPTIONS.map((option) => (
            <label key={option} className="flex min-h-12 items-center gap-3 font-semibold">
              <input
                type="radio" name="remind" className="size-5 accent-accent" checked={settings.remind === option}
                onChange={() => onOptions({ remind: option })}
              />
              {t.remind[option]}
            </label>
          ))}
        </div>
        <label className="flex min-h-11 items-center gap-3 font-semibold">
          <input
            type="checkbox" className="size-5 shrink-0 accent-accent" checked={settings.noteInReminder}
            onChange={(e) => onOptions({ noteInReminder: e.target.checked })}
          />
          {t.noteInReminder}
        </label>
        <p className="text-sm text-soft">{t.morningAlways}</p>
      </Section>

      <Section title={t.backup}>
        <p className="text-sm text-soft">{t.backupWhy}</p>
        <PrimaryButton onClick={backup}>{t.makeBackup}</PrimaryButton>
        <button type="button" onClick={() => file.current?.click()} className={plainButton}>{t.restore}</button>
        <input
          ref={file} type="file" hidden
          onChange={(e) => { void readFile(e.target.files?.[0]); e.target.value = ''; }}
        />
        {message && <p role="status" className="font-bold text-accent">{message}</p>}
      </Section>

      {phone.isNative && (
        <Section title={t.setupTitle}>
          <PhoneSetup permissions={permissions} onChanged={onPermissions} />
        </Section>
      )}

      {/* Temporary, while reminders are being tried on real phones. */}
      <button type="button" onClick={onOpenTest} className="min-h-11 font-bold text-soft">{t.reminderTest}</button>

      {found && (
        <Sheet title={t.restore} onClose={() => setFound(null)}>
          <p className="font-semibold">{t.restoreSure(found.entries.length, found.clients.length)}</p>
          <PrimaryButton onClick={() => { onRestore(found); setFound(null); setMessage(t.restored); }}>{t.replace}</PrimaryButton>
          <button type="button" onClick={() => setFound(null)} className={`${plainButton} shrink-0`}>{t.cancel}</button>
        </Sheet>
      )}
    </main>
  );
}
