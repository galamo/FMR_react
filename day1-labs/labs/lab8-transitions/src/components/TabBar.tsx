export type TabId = 'overview' | 'orders' | 'contact';

export const TABS: readonly { id: TabId; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'orders', label: 'Orders (slow)' },
  { id: 'contact', label: 'Contact' },
];

interface TabBarProps {
  active: TabId;
  /** Tab being rendered in the background (only with useTransition). */
  pending?: TabId | null;
  onSelect: (id: TabId, clickedAt: number) => void;
}

export function TabBar({ active, pending, onSelect }: TabBarProps) {
  return (
    <div className="tabs" role="tablist" aria-label="Store sections">
      {TABS.map((t) => (
        <button
          key={t.id}
          type="button"
          role="tab"
          className={['btn', pending === t.id ? 'pending' : ''].join(' ')}
          aria-selected={active === t.id}
          onClick={(e) => onSelect(t.id, e.timeStamp)}
        >
          {t.label}
          {pending === t.id && <span className="spinner" />}
        </button>
      ))}
    </div>
  );
}
