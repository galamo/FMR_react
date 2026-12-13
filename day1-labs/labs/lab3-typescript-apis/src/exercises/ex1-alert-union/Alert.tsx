/**
 * Exercise 1: make invalid alerts impossible to write.
 *
 * Product rules:
 *   success → may auto-close (`autoClose` ms). Nothing else.
 *   error   → MUST have `onRetry`. Must NOT auto-close (errors never disappear).
 *   warning → may have an action: `actionLabel` and `onAction` TOGETHER, or neither.
 *   info    → title and children only.
 *
 * Today every extra prop is optional, so nonsense like
 *   <Alert type="success" onRetry={…} />   or   <Alert type="error" />
 * compiles. Refactor AlertProps into a discriminated union so it doesn't.
 *
 * Graded by the compiler: Alert.type-test.tsx must type-check
 * (its @ts-expect-error lines must really be errors).
 * Done when: npm run test:lab3 -- ex1  passes  (and npm run typecheck:lab3 is clean for this folder).
 */
import { useEffect, useState, type ReactNode } from 'react';
import { Button } from '../../example/Button';

export interface AlertProps {
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  children?: ReactNode;
  onRetry?: () => void;
  autoClose?: number;
  actionLabel?: string;
  onAction?: () => void;
}

const ICON = { success: '✓', error: '✕', warning: '!', info: 'i' } as const;
const CALLOUT = { success: 'callout-success', error: 'callout-danger', warning: '', info: 'callout-info' } as const;

export function Alert(props: AlertProps) {
  const { type, title, children, onRetry, autoClose, actionLabel, onAction } = props;
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (!autoClose) return;
    const id = setTimeout(() => setVisible(false), autoClose);
    return () => clearTimeout(id);
  }, [autoClose]);

  if (!visible) return null;

  return (
    <div role={type === 'error' ? 'alert' : 'status'} className={`callout ${CALLOUT[type]} stack`}>
      <strong>
        <span aria-hidden="true">{ICON[type]}</span> {title}
      </strong>
      {children}
      {type === 'error' && onRetry && (
        <Button variant="danger" onClick={onRetry}>
          Retry
        </Button>
      )}
      {type === 'warning' && actionLabel && onAction && (
        <Button variant="ghost" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
