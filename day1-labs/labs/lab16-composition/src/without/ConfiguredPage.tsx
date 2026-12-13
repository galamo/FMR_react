import { forwardRef, useRef, useState } from 'react';

type Theme = 'light' | 'dark';

/**
 * ❌ A "configurable" panel: every new need becomes another prop.
 * Want a list in the body? Add `items`. Two buttons? `secondaryLabel`… The API grows forever.
 */
function ConfigPanel({
  title,
  text,
  showButton,
  buttonLabel,
  onButtonClick,
  theme,
}: {
  title: string;
  text?: string;
  showButton?: boolean;
  buttonLabel?: string;
  onButtonClick?: () => void;
  theme: Theme;
}) {
  return (
    <div style={{ border: '1px solid #999', borderRadius: 6, padding: 12, background: theme === 'light' ? '#fafafa' : '#222' }}>
      <div style={{ fontWeight: 700, marginBottom: 8 }}>{title}</div>
      {text && <div>{text}</div>}
      {showButton && (
        <button type="button" className="btn" onClick={onButtonClick}>
          {buttonLabel ?? 'Button'}
        </button>
      )}
    </div>
  );
}

/** ❌ A homemade "table" made of divs: no <table>, no headers for screen readers, hand-rolled styling. */
function DivTable() {
  const rows = [
    ['Ada', 'admin'],
    ['Bea', 'member'],
    ['Cid', 'member'],
    ['Dee', 'admin'],
  ];
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', border: '1px solid #999' }}>
      <div style={{ fontWeight: 700, padding: 6 }}>Name</div>
      <div style={{ fontWeight: 700, padding: 6 }}>Role</div>
      {rows.flat().map((cell, i) => (
        <div key={i} style={{ padding: 6, borderTop: '1px solid #ccc' }}>
          {cell}
        </div>
      ))}
    </div>
  );
}

/** ❌ The pre-19 way: forwardRef wrapper (still works, but no longer needed and on the way out). */
const OldTextField = forwardRef<HTMLInputElement, { label: string }>(function OldTextField({ label }, ref) {
  return (
    <label className="field">
      {label}
      <input ref={ref} />
    </label>
  );
});

/** ❌ Theme passed by hand through every layer. */
function Toolbar({ theme, toggle }: { theme: Theme; toggle: () => void }) {
  return (
    <div>
      <ToolbarRow theme={theme} toggle={toggle} />
    </div>
  );
}
function ToolbarRow({ theme, toggle }: { theme: Theme; toggle: () => void }) {
  return (
    <button type="button" className="btn btn-primary" onClick={toggle}>
      Theme: {theme}
    </button>
  );
}

export function ConfiguredPage() {
  const [theme, setTheme] = useState<Theme>('light');
  const [pong, setPong] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const toggle = () => setTheme((t) => (t === 'light' ? 'dark' : 'light'));

  return (
    <div style={{ background: theme === 'light' ? '#fff' : '#111', color: theme === 'light' ? '#111' : '#eee', padding: '1rem', borderRadius: 8 }}>
      <div className="stack" style={{ gap: '1.25rem' }}>
        <section className="stack" aria-label="Configured panel">
          <h2>Configured panel (props for everything)</h2>
          <div className="grid-2">
            <ConfigPanel title="Summary" text="Two open items." theme={theme} />
            <ConfigPanel title="Actions" showButton buttonLabel="Ping" onButtonClick={() => setPong((n) => n + 1)} theme={theme} />
          </div>
          {pong > 0 && <span>pong ×{pong}</span>}
          <p className="demo-note">To put a list or a second button in the body you must change ConfigPanel itself.</p>
        </section>

        <section className="stack" aria-label="Div table">
          <h2>Homemade table (divs)</h2>
          <DivTable />
        </section>

        <section className="stack" aria-label="forwardRef">
          <h2>Ref through forwardRef</h2>
          <div className="row" style={{ alignItems: 'end' }}>
            <OldTextField label="Title" ref={inputRef} />
            <button type="button" className="btn" onClick={() => inputRef.current?.focus()}>
              Focus title
            </button>
          </div>
        </section>

        <section className="stack" aria-label="Theme prop drilling">
          <h2>Theme drilled through props</h2>
          <Toolbar theme={theme} toggle={toggle} />
        </section>
      </div>
    </div>
  );
}
