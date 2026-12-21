import { monthGrid } from '../domain/dates';
import { formatDay } from '../format';
import { t } from '../i18n';

interface Props {
  month: string;
  today: string;
  selected: string;
  /** Number of entries per day. */
  counts: Map<string, number>;
  onSelect: (day: string) => void;
}

export function Calendar({ month, today, selected, counts, onSelect }: Props) {
  const look = (day: string) => {
    const border = day === today ? 'border-accent' : 'border-transparent';
    if (day === selected) return 'border-accent bg-accent text-white';
    if (day.slice(0, 7) !== month.slice(0, 7)) return `${border} text-soft opacity-60`;
    if (day < today) return `${border} bg-muted text-soft`;
    return `${day === today ? border : 'border-line'} bg-white`;
  };
  return (
    <div className="grid grid-cols-7 gap-1 px-4 text-center">
      {t.weekdays.map((d) => <div key={d} className="pb-1 text-xs font-bold text-soft">{d}</div>)}
      {monthGrid(month).map((day) => {
        const n = counts.get(day) ?? 0;
        return (
          <button
            key={day} type="button" onClick={() => onSelect(day)} aria-pressed={day === selected}
            aria-label={`${formatDay(day)}, ${n ? t.entries(n) : t.noEntries}`}
            className={`flex h-12 flex-col items-center justify-center gap-1 rounded-xl border-2 text-[15px] font-bold ${look(day)}`}
          >
            {Number(day.slice(8))}
            <span className={`size-1.5 rounded-full ${n ? (day === selected ? 'bg-white' : 'bg-accent') : ''}`} />
          </button>
        );
      })}
    </div>
  );
}
