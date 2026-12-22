import { t } from '../i18n';

export type Tab = 'diary' | 'clients' | 'money';

const ICONS: Record<Tab, string> = {
  diary: 'M4 6h16v14H4zM4 10.5h16M8 3.5v4M16 3.5v4',
  clients: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14.4c2.2.7 3.5 2.6 3.5 5.6',
  money: 'M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17zM15.5 9a4 4 0 1 0 0 6M7.5 11H13M7.5 13.5h5',
};

export function BottomNav({ tab, onSelect }: { tab: Tab; onSelect: (tab: Tab) => void }) {
  return (
    <nav className="fixed inset-x-0 bottom-0 border-t-[1.5px] border-line bg-white pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto flex h-16 max-w-md">
        {(Object.keys(ICONS) as Tab[]).map((id) => (
          <button
            key={id} type="button" onClick={() => onSelect(id)} aria-current={id === tab ? 'page' : undefined}
            className={`flex flex-1 flex-col items-center justify-center gap-0.5 text-xs font-bold ${id === tab ? 'text-accent' : 'text-soft'}`}
          >
            <svg viewBox="0 0 24 24" className="size-6 fill-none stroke-current stroke-2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d={ICONS[id]} />
            </svg>
            {t.tabs[id]}
          </button>
        ))}
      </div>
    </nav>
  );
}
