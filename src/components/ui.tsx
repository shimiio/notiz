import { useBack } from '../back';
import { useEffect, type ComponentProps, type ReactNode } from 'react';
import { t } from '../i18n';

export const inputClass =
  'min-h-12 w-full min-w-0 rounded-xl border-[1.5px] border-line bg-white px-3.5 text-base outline-accent';

export function PrimaryButton(props: ComponentProps<'button'>) {
  return (
    <button
      type="button"
      {...props}
      className="min-h-14 w-full rounded-2xl bg-accent text-lg font-extrabold text-white active:opacity-80 disabled:bg-muted disabled:text-soft"
    />
  );
}

export function Chip({ active, ...props }: ComponentProps<'button'> & { active?: boolean }) {
  const colors = active ? 'bg-ink text-white' : 'bg-blush text-ink';
  return (
    <button
      type="button"
      aria-pressed={active}
      {...props}
      className={`min-h-11 shrink-0 rounded-full px-1 text-[15px] not-in-[.grid]:px-4 font-bold ${colors}`}
    />
  );
}

/** A one-line notice with an action, above the day's entries. */
export function Notice({ text, action, onClick }: { text: string; action: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="flex min-h-12 w-full items-center justify-between gap-3 rounded-2xl bg-blush px-4 text-left font-bold">
      {text} <span className="shrink-0 text-accent">{action}</span>
    </button>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block min-w-0 flex-1">
      <span className="mb-1.5 block text-sm font-bold text-soft">{label}</span>
      {children}
    </label>
  );
}

/** Panel sliding over the bottom of the screen. */
export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useBack(onClose);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-10 flex flex-col justify-end">
      <button type="button" aria-label={t.close} onClick={onClose} className="absolute inset-0 bg-ink/50" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="relative mx-auto flex max-h-[90dvh] w-full max-w-md flex-col gap-4 overflow-y-auto rounded-t-3xl bg-white px-5 pt-5 pb-[calc(env(safe-area-inset-bottom)+20px)]"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-extrabold">{title}</h2>
          <button type="button" aria-label={t.close} onClick={onClose} className="size-11 shrink-0 rounded-full bg-muted text-2xl leading-none">
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
