import { useId, type ReactNode } from 'react';
import { useControllableState } from './useControllableState';

/** Controlled XOR uncontrolled: `open` requires `onOpenChange`, and can't be mixed with `defaultOpen`. */
export type OpenState =
  | { open: boolean; onOpenChange: (open: boolean) => void; defaultOpen?: never }
  | { open?: never; defaultOpen?: boolean; onOpenChange?: (open: boolean) => void };

export type DisclosureProps = OpenState & {
  /** The button text. */
  summary: ReactNode;
  children: ReactNode;
};

/**
 * A native <button aria-expanded aria-controls>: Enter and Space work for free, it is focusable,
 * and screen readers announce "collapsed / expanded". No <div onClick>.
 */
export function Disclosure({ summary, children, open, defaultOpen = false, onOpenChange }: DisclosureProps) {
  const [isOpen, setOpen] = useControllableState(open, defaultOpen, onOpenChange);
  const contentId = useId();
  return (
    <div className="pk-disclosure">
      <button type="button" className="pk-disclosure-button" aria-expanded={isOpen} aria-controls={contentId} onClick={() => setOpen(!isOpen)}>
        <span aria-hidden="true">{isOpen ? '▾' : '▸'}</span> {summary}
      </button>
      <div id={contentId} hidden={!isOpen} className="pk-disclosure-content">
        {children}
      </div>
    </div>
  );
}
