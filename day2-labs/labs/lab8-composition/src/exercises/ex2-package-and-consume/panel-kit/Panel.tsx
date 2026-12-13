import { createContext, use, useId, type ReactNode } from 'react';
import { cx } from './cx';

export interface PanelProps {
  children: ReactNode;
  compact?: boolean;
}

const HeadingId = createContext<string | null>(null);

function PanelRoot({ children, compact = false }: PanelProps) {
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} className={cx('card', 'stack', compact && 'compact')}>
      <HeadingId value={headingId}>{children}</HeadingId>
    </section>
  );
}

function Header({ children }: { children: ReactNode }) {
  const id = use(HeadingId);
  return (
    <h3 id={id ?? undefined} style={{ margin: 0, fontSize: '1rem' }}>
      {children}
    </h3>
  );
}

function Body({ children }: { children: ReactNode }) {
  return <div>{children}</div>;
}

function Actions({ children }: { children: ReactNode }) {
  return <div className="row">{children}</div>;
}

export const Panel = Object.assign(PanelRoot, { Header, Body, Actions });
