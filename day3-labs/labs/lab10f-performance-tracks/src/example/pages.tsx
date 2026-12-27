import { Suspense, startTransition, use, useDeferredValue, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { Button } from '@shared/ui/Button';
import { Card } from '@shared/ui/Card';
import { Intro } from '@shared/ui/LabInfo';
import { busyWait } from '@shared/ui/perf';

function SlowPanel({ name, version }: { name: string; version: number }) {
  busyWait(60);
  return <p>{name}: {version}</p>;
}

function Details({ promise }: { promise: Promise<string> }) {
  return <p>{use(promise)}</p>;
}

const loadDetails = () => new Promise<string>((resolve) => setTimeout(() => resolve('Details loaded'), 700));

function EffectPanel({ version }: { version: number }) {
  useEffect(() => {
    busyWait(20); // visible as "Remaining Effects" on the Scheduler track
  }, [version]);
  return <p>Effect ran for version {version}</p>;
}

/** One button for each kind of React work. Record in the Performance panel, press, stop. */
export function TracksPage() {
  const [blocking, setBlocking] = useState(0);
  const [transition, setTransition] = useState(0);
  const [details, setDetails] = useState<Promise<string> | null>(null);
  const [effect, setEffect] = useState(0);
  return (
    <>
      <Intro kind="info" title="Four buttons, four things to find">
        DevTools, <strong>Performance</strong>, Record. Press the buttons with a short pause between them. Stop, and open the <strong>Scheduler</strong> and <strong>Components</strong> tracks.
      </Intro>
      <Card title="Make some work for React">
        <div className="row">
          <Button onClick={() => setBlocking(blocking + 1)}>1 · Blocking update</Button>
          <Button onClick={() => startTransition(() => setTransition(transition + 1))}>2 · Transition</Button>
          <Button onClick={() => setDetails(loadDetails())}>3 · Suspense</Button>
          <Button onClick={() => setEffect(effect + 1)}>4 · Effect</Button>
        </div>
        <SlowPanelMemo name="Blocking" version={blocking} />
        <SlowPanelMemo name="Transition" version={transition} />
        <Suspense fallback={<p>Loading details…</p>}>{details && <Details promise={details} />}</Suspense>
        <EffectPanel version={effect} />
      </Card>
      <Card title="Where to look">
        <table>
          <thead>
            <tr>
              <th>Button</th>
              <th>Track</th>
              <th>You should see</th>
            </tr>
          </thead>
          <tbody>
            <tr><td>1</td><td>Scheduler, Blocking</td><td>Update, Render, Commit, one after the other</td></tr>
            <tr><td>2</td><td>Scheduler, Transition</td><td>the same work, but it can be interrupted</td></tr>
            <tr><td>3</td><td>Scheduler, Suspense</td><td>the content replaces the fallback later</td></tr>
            <tr><td>4</td><td>Scheduler and Components</td><td>Remaining Effects, and the Effect of EffectPanel</td></tr>
          </tbody>
        </table>
      </Card>
    </>
  );
}

function SlowPanelMemo({ name, version }: { name: string; version: number }) {
  // The element is reused while its props are the same, so each button renders only its own panel.
  return useMemo(() => <SlowPanel name={name} version={version} />, [name, version]);
}

const ORDERS = Array.from({ length: 40 }, (_, i) => ({ id: `ORD-${i + 1}`, paid: i % 3 === 0 }));

function OrderCount({ count }: { count: number }) {
  busyWait(40);
  return <strong>{count} orders</strong>;
}

/** Without: the count is copied into state by an Effect, so React renders twice. */
function CopiedCount({ paidOnly }: { paidOnly: boolean }) {
  const [count, setCount] = useState(0);
  useLayoutEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the problem this page shows
    setCount(ORDERS.filter((order) => !paidOnly || order.paid).length);
  }, [paidOnly]);
  return <OrderCount count={count} />;
}

/** With: the count is calculated during the render. */
function CalculatedCount({ paidOnly }: { paidOnly: boolean }) {
  const count = ORDERS.filter((order) => !paidOnly || order.paid).length;
  return <OrderCount count={count} />;
}

function CountPage({ kind }: { kind: 'without' | 'with' }) {
  const [paidOnly, setPaidOnly] = useState(false);
  const Count = kind === 'without' ? CopiedCount : CalculatedCount;
  return (
    <Card title="Orders">
      <label className="row">
        <input type="checkbox" checked={paidOnly} onChange={(event) => setPaidOnly(event.target.checked)} />
        Paid only
      </label>
      <p><Count paidOnly={paidOnly} /></p>
    </Card>
  );
}

export function CascadePage() {
  return (
    <>
      <Intro kind="without" title="A cascading update: one click, two renders">
        Record one click on the checkbox. The Scheduler track shows <strong>Cascading Update</strong> and a second render. Click it: it names the component that caused it.
      </Intro>
      <CountPage kind="without" />
    </>
  );
}

export function NoCascadePage() {
  return (
    <>
      <Intro kind="with" title="One click, one render">
        The same recording has one Update, one Render and one Commit.
      </Intro>
      <CountPage kind="with" />
    </>
  );
}

function Results({ text }: { text: string }) {
  busyWait(120);
  return <p>Results for “{text}”</p>;
}

/** The list follows the input a little later. Only here to show how it looks in the tracks. */
export function DeferredPage() {
  const [text, setText] = useState('');
  const deferred = useDeferredValue(text);
  const results = useMemo(() => <Results text={deferred} />, [deferred]);
  return (
    <>
      <Intro kind="info" title="Two priorities in one recording">
        Record while you type three letters. The input is on the <strong>Blocking</strong> track. The slow results are on the <strong>Transition</strong> track.
      </Intro>
      <Card title="Search">
        <input aria-label="Search" value={text} onChange={(event) => setText(event.target.value)} />
        {results}
      </Card>
    </>
  );
}
