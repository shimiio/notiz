import { useState } from 'react';
import { parsePrice } from '../domain/diary';
import type { Entry } from '../domain/types';
import { entryTitle } from '../format';
import { t } from '../i18n';
import { Field, inputClass, PrimaryButton, Sheet } from './ui';

interface Props {
  entry: Entry;
  suggested: number | null;
  onDone: (price: number | null) => void;
  onClose: () => void;
}

/** Marks a visit done: one tap when the suggested price is right. */
export function DoneSheet({ entry, suggested, onDone, onClose }: Props) {
  const [text, setText] = useState(suggested === null ? '' : String(suggested));
  const price = parsePrice(text);
  return (
    <Sheet title={entryTitle(entry)} onClose={onClose}>
      <form className="flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); if (price !== undefined) onDone(price); }}>
        <Field label={t.received}>
          <input
            autoFocus={suggested === null} inputMode="decimal" value={text} onChange={(e) => setText(e.target.value)}
            className={`${inputClass} min-h-16 text-3xl! font-extrabold`}
          />
        </Field>
        <PrimaryButton type="submit" disabled={price === undefined}>{price === undefined ? t.badPrice : t.done}</PrimaryButton>
      </form>
      <button type="button" onClick={() => onDone(null)} className="min-h-12 rounded-2xl font-bold text-soft">{t.withoutPrice}</button>
    </Sheet>
  );
}
