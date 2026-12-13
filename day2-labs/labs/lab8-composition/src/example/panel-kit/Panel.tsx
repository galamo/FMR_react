import { useId, type ReactNode } from 'react';
import type { OpenState } from './Disclosure';
import { PanelContext, usePanel, type Density } from './PanelContext';
import { useControllableState } from './useControllableState';

export type PanelProps = {
  children: ReactNode;
  density?: Density;
  /** Heading level of Panel.Header (default 3), so the panel fits any page outline. */
  headingLevel?: 2 | 3 | 4;
} & (({ collapsible: true } & OpenState) | { collapsible?: false; open?: never; defaultOpen?: never; onOpenChange?: never });

/**
 * <section aria-labelledby={heading}>: a landmark with a name, found by role "region".
 * Slots read density, ids and the open state from context: no prop drilling, no config props.
 */
function PanelRoot(props: PanelProps) {
  const { children, density = 'comfortable', headingLevel = 3 } = props;
  const headingId = useId();
  const bodyId = useId();
  const collapsible = props.collapsible === true;
  const [open, setOpen] = useControllableState(props.open, props.defaultOpen ?? true, props.onOpenChange);

  return (
    <section aria-labelledby={headingId} className={`pk-panel pk-${density}`}>
      {/* React 19: the context itself is the provider */}
      <PanelContext
        value={{ density, headingLevel, headingId, bodyId, open: collapsible ? open : true, toggle: collapsible ? () => setOpen(!open) : undefined }}
      >
        {children}
      </PanelContext>
    </section>
  );
}

function Header({ children, extra }: { children: ReactNode; extra?: ReactNode }) {
  const panel = usePanel('Header');
  const Heading = `h${panel.headingLevel}` as const;
  return (
    <header className="pk-header">
      <Heading id={panel.headingId} className="pk-heading">
        {panel.toggle ? (
          // The heading CONTAINS the button (the accordion pattern): the region keeps a clean name.
          <button type="button" className="pk-toggle" aria-expanded={panel.open} aria-controls={panel.bodyId} onClick={panel.toggle}>
            <span aria-hidden="true">{panel.open ? '▾' : '▸'}</span> {children}
          </button>
        ) : (
          children
        )}
      </Heading>
      {extra && <div className="pk-header-extra">{extra}</div>}
    </header>
  );
}

function Body({ children }: { children: ReactNode }) {
  const panel = usePanel('Body');
  return (
    <div id={panel.bodyId} className="pk-body" hidden={!panel.open}>
      {children}
    </div>
  );
}

function Actions({ children }: { children: ReactNode }) {
  const panel = usePanel('Actions');
  if (!panel.open) return null;
  return <footer className="pk-actions">{children}</footer>;
}

/** Compound component: one name to import, the slots hang off it. */
export const Panel = Object.assign(PanelRoot, { Header, Body, Actions });
