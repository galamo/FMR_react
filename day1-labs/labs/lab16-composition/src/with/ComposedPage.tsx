import Button from '@mui/material/Button';
import { useRef, useState } from 'react';
import { Panel } from './Panel';
import { PeopleTable } from './PeopleTable';
import { TextField } from './TextField';
import { ThemeProvider } from './theme/ThemeProvider';
import { ThemeToggle } from './theme/ThemeToggle';

export function ComposedPage() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [pong, setPong] = useState(0);

  return (
    <ThemeProvider>
      <div className="stack" style={{ gap: '1.25rem' }}>
        <section className="stack" aria-label="Panel slot">
          <h2>Panel slot</h2>
          <div className="grid-2">
            <Panel title="Summary">
              <p>Two open items.</p>
            </Panel>
            <Panel title="Actions">
              <Button variant="outlined" type="button" onClick={() => setPong((n) => n + 1)}>
                Ping
              </Button>
              {pong > 0 && <span style={{ marginLeft: 12 }}>pong ×{pong}</span>}
            </Panel>
          </div>
          <p className="demo-note">The button is a child of Panel, not a buttonLabel prop. Panel would accept a chart, a form, anything.</p>
        </section>

        <section className="stack" aria-label="Table from the UI package">
          <h2>Table from the UI package</h2>
          <PeopleTable />
        </section>

        <section className="stack" aria-label="Ref as a prop">
          <h2>Ref as a prop</h2>
          <div className="row" style={{ alignItems: 'end' }}>
            <TextField label="Title" ref={inputRef} />
            <Button variant="outlined" type="button" onClick={() => inputRef.current?.focus()}>
              Focus title
            </Button>
          </div>
        </section>

        <section className="stack" aria-label="Provider shorthand">
          <h2>Provider shorthand</h2>
          <div>
            <ThemeToggle />
          </div>
          <p className="demo-note">ThemeToggle is nested inside the provider and reads use(ThemeContext). No props were passed down.</p>
        </section>
      </div>
    </ThemeProvider>
  );
}
