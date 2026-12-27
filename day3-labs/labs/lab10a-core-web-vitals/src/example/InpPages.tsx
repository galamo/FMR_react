import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { Button } from '@shared/ui/Button';
import { Card } from '@shared/ui/Card';
import { Intro } from '@shared/ui/LabInfo';
import { busyWait } from '@shared/ui/perf';
import { VitalsPanel } from '@shared/perf/vitalsPanel';
import { yieldToMain } from '@shared/perf/yieldToMain';

const WORK_MS = 400;

/** Slow part 1: the main thread is already busy when the click arrives. */
function InputDelay() {
  const [count, setCount] = useState(0);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!busy) return;
    const work = setInterval(() => busyWait(WORK_MS), WORK_MS + 100);
    const end = setTimeout(() => setBusy(false), 5000);
    return () => {
      clearInterval(work);
      clearTimeout(end);
    };
  }, [busy]);

  return (
    <div className="row">
      <Button onClick={() => setBusy(true)} disabled={busy}>
        {busy ? 'Working in the background…' : 'Start background work (5 s)'}
      </Button>
      <Button onClick={() => setCount(count + 1)}>1 · Input delay ({count})</Button>
      <span className="muted small">Start the work, then click button 1 a few times.</span>
    </div>
  );
}

/** Slow part 2: the click handler itself is slow. */
function Processing() {
  const [count, setCount] = useState(0);
  return (
    <Button
      onClick={() => {
        busyWait(WORK_MS);
        setCount(count + 1);
      }}
    >
      2 · Processing ({count})
    </Button>
  );
}

/** Slow part 3: the handler is quick, but the next frame has a lot of work. flushSync keeps the render in that frame. */
function Presentation() {
  const [rows, setRows] = useState(0);
  return (
    <div className="stack">
      <Button onClick={() => requestAnimationFrame(() => flushSync(() => setRows(rows === 0 ? 15000 : 0)))}>
        3 · Presentation ({rows} cells)
      </Button>
      <div style={{ height: 80, overflow: 'auto', fontSize: 10 }}>
        {Array.from({ length: rows }, (_, i) => (
          <span key={i} className="badge">
            {i}
          </span>
        ))}
      </div>
    </div>
  );
}

export function InpWithoutPage() {
  return (
    <>
      <Intro kind="without" title="INP: three ways to be slow">
        Click one button, then read the three parts in the panel. INP keeps the slowest interaction, so reload between buttons.
      </Intro>
      <VitalsPanel only={['INP']} />
      <Card title="Three slow buttons">
        <div className="stack">
          <InputDelay />
          <div>
            <Processing />
          </div>
          <Presentation />
        </div>
      </Card>
    </>
  );
}

/** The same amount of work, in small pieces. The user sees “Working…” at once. */
async function exportOrders(onProgress: (percent: number) => void) {
  const steps = 40;
  for (let step = 1; step <= steps; step++) {
    await yieldToMain();
    busyWait(WORK_MS / steps);
    onProgress(Math.round((step / steps) * 100));
  }
}

export function InpWithPage() {
  const [percent, setPercent] = useState<number | null>(null);
  const working = percent !== null && percent < 100;
  return (
    <>
      <Intro kind="with" title="INP: answer first, work later">
        The same work, cut into small pieces with <code>yieldToMain()</code>. The browser can paint between the pieces.
      </Intro>
      <VitalsPanel only={['INP']} />
      <Card title="Export orders">
        <div className="row">
          <Button
            disabled={working}
            onClick={() => {
              setPercent(0);
              void exportOrders(setPercent);
            }}
          >
            Export
          </Button>
          <span role="status">{percent === null ? 'Not started' : working ? `Working… ${percent}%` : 'Done'}</span>
        </div>
      </Card>
    </>
  );
}
