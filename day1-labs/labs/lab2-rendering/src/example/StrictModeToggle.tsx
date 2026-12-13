import { StrictMode, useState, type ReactNode } from 'react';
import { logInteraction } from './renderLogStore';

/**
 * Wraps its children in <StrictMode> when on. In development, Strict Mode:
 *  - calls component functions (and useState/useMemo initializers) twice,
 *  - runs every Effect's setup → cleanup → setup once more on mount,
 * so impure renders and missing cleanups show up early.
 *
 * Note: toggling changes the element *type* above the board (StrictMode vs
 * Fragment), so the whole board remounts. That itself is a diffing lesson.
 */
export function StrictModeToggle({ children }: { children: ReactNode }) {
  const [strict, setStrict] = useState(false);

  return (
    <div className="stack">
      <label className="row small callout callout-info">
        <input
          type="checkbox"
          checked={strict}
          onChange={(e) => {
            logInteraction(`Strict Mode ${e.target.checked ? 'ON' : 'OFF'} (board remounts)`);
            setStrict(e.target.checked);
          }}
        />
        <span>
          <strong>Strict Mode</strong>: double render + double Effect in development
        </span>
      </label>
      {strict ? <StrictMode>{children}</StrictMode> : <>{children}</>}
    </div>
  );
}
