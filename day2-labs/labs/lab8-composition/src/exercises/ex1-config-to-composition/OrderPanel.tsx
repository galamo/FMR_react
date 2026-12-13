/**
 * Exercise 1: from config props to composition.
 *
 * Every new screen added a prop. Now there are 12, and the toggle is a <div onClick>:
 * no keyboard, no aria-expanded, no heading, no region name.
 *
 * Target API (see ex1.type-test.tsx):
 *
 *   <OrderPanel collapsible defaultOpen={false}>          ← or: open={open} onOpenChange={setOpen}
 *     <OrderPanel.Header>Today's orders</OrderPanel.Header>
 *     <OrderPanel.Body>…</OrderPanel.Body>
 *     <OrderPanel.Actions><Button>Export</Button></OrderPanel.Actions>
 *   </OrderPanel>
 *
 * 1. Slots instead of config props: OrderPanel.Header / .Body / .Actions (compound component + context).
 * 2. Collapsing: controlled (open + onOpenChange) OR uncontrolled (defaultOpen). Encode it in the
 *    TYPE, so `open` without `onOpenChange`, or `open` with `defaultOpen`, does not compile.
 * 3. A real heading (h3) containing a <button aria-expanded aria-controls>; the <section> is
 *    labelled by the heading (aria-labelledby) so it is a named region.
 * 4. Update the 3 call sites in usages.tsx.
 * Done when: npm run test:lab8 -- ex1  passes (ex1.test.tsx + ex1.type-test.tsx).
 * Hint: the example's panel-kit (src/example/panel-kit) is one possible answer. Try first.
 */
import { useState, type ReactNode } from 'react';
import { Button } from '@shared/ui/Button';

export interface FooterButton {
  label: string;
  onClick: () => void;
  variant?: 'primary' | 'secondary';
}

export interface OrderPanelProps {
  showHeader?: boolean;
  headerTitle?: string;
  headerIcon?: string;
  headerSubtitle?: string;
  headerBadge?: string;
  body: ReactNode;
  emptyText?: string;
  footerButtons?: FooterButton[];
  collapsible?: boolean;
  startCollapsed?: boolean;
  onToggle?: (collapsed: boolean) => void;
  compact?: boolean;
}

export function OrderPanel(props: OrderPanelProps) {
  const [collapsed, setCollapsed] = useState(props.startCollapsed ?? false);
  return (
    <div className={`card${props.compact ? ' compact' : ''}`}>
      {props.showHeader !== false && (
        <div
          className="row"
          style={{ cursor: props.collapsible ? 'pointer' : undefined }}
          onClick={() => {
            if (!props.collapsible) return;
            setCollapsed(!collapsed);
            props.onToggle?.(!collapsed);
          }}
        >
          {props.headerIcon} <strong>{props.headerTitle}</strong>
          {props.headerSubtitle && <span className="muted small">{props.headerSubtitle}</span>}
          {props.headerBadge && <span className="badge">{props.headerBadge}</span>}
        </div>
      )}
      {!collapsed && <div>{props.body ?? props.emptyText}</div>}
      {!collapsed && props.footerButtons && (
        <div className="row">
          {props.footerButtons.map((b) => (
            <Button key={b.label} variant={b.variant} onClick={b.onClick}>
              {b.label}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}
