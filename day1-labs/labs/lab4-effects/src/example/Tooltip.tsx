import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';

interface TooltipProps {
  label: string;
  children: ReactNode;
}

interface Position {
  top: number;
  left: number;
  placement: 'above' | 'below';
}

/**
 * Measures before paint. useLayoutEffect runs after React updated the DOM but
 * before the browser paints, so we can read the tooltip's size, decide
 * above/below, and set the position: the user never sees it in the wrong place.
 * With useEffect, there would be one painted frame at the wrong position (a "jump").
 */
export function Tooltip({ label, children }: TooltipProps) {
  const id = useId();
  const anchorRef = useRef<HTMLButtonElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<Position | null>(null);

  useLayoutEffect(() => {
    if (!open || !anchorRef.current || !tipRef.current) return;
    const anchor = anchorRef.current.getBoundingClientRect();
    const tip = tipRef.current.getBoundingClientRect();
    const placement = anchor.top - tip.height - 8 < 0 ? 'below' : 'above';
    // Measuring the DOM and storing the result is the documented use of a layout effect.
    setPosition({
      top: placement === 'above' ? anchor.top - tip.height - 8 : anchor.bottom + 8,
      left: Math.max(8, anchor.left + anchor.width / 2 - tip.width / 2),
      placement,
    });
  }, [open]);

  const hide = () => {
    setOpen(false);
    setPosition(null);
  };

  return (
    <>
      <button
        ref={anchorRef}
        type="button"
        className="btn btn-ghost"
        aria-describedby={open ? id : undefined}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={hide}
        onFocus={() => setOpen(true)}
        onBlur={hide}
      >
        {children}
      </button>
      {open && (
        <div
          ref={tipRef}
          id={id}
          role="tooltip"
          className="card small"
          style={{
            position: 'fixed',
            top: position?.top ?? 0,
            left: position?.left ?? 0,
            visibility: position ? 'visible' : 'hidden',
            maxWidth: 240,
            padding: '0.4rem 0.6rem',
            zIndex: 10,
            pointerEvents: 'none',
          }}
        >
          {label}
        </div>
      )}
    </>
  );
}
