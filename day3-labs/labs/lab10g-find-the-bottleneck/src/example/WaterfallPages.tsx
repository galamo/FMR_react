import { useEffect, useState, type ReactNode } from 'react';
import { getJson } from '@shared/api';
import type { DemoPost, DemoUser, DetailsText, Note } from '@shared/contracts/syllabus';
import { Button } from '@shared/ui/Button';
import { Card } from '@shared/ui/Card';
import { Intro } from '@shared/ui/LabInfo';

type Load = (signal: AbortSignal) => Promise<unknown>;

/** The second request does not need the first answer, but it waits for it. */
const oneByOne: Load = async (signal) => {
  await getJson('/api/users', { signal });
  await getJson('/api/posts', { signal });
  await getJson('/api/details', { signal });
};


function LoadTime({ load }: { load: Load }) {
  const [state, setState] = useState<string>('Loading…');
  useEffect(() => {
    const controller = new AbortController();
    const start = performance.now();
    load(controller.signal).then(
      () => setState(`Everything loaded after ${Math.round(performance.now() - start)} ms`),
      (error: unknown) => {
        if (!controller.signal.aborted) setState(`Failed: ${String(error)}`);
      },
    );
    return () => controller.abort();
  }, [load]);
  return (
    <Card title="Dashboard data">
      <p className="big-number">{state}</p>
      <p className="demo-note">Open the Network tab and reload. Look at the Waterfall column.</p>
    </Card>
  );
}

export function WaterfallPage() {
  return (
    <>
      <Intro kind="without" title="A staircase in the Network tab">
        Each request starts when the one before it ends. The times add up.
      </Intro>
      <LoadTime load={oneByOne} />
    </>
  );
}

type Mode = 'all' | 'allSettled';

const MODES: readonly { id: Mode; label: string }[] = [
  { id: 'all', label: 'Promise.all' },
  { id: 'allSettled', label: 'Promise.allSettled: one request fails' },
];

/** Only one mode is on the page at a time, so the Network tab shows only its requests. */
export function ParallelPage() {
  const [mode, setMode] = useState<Mode>('all');
  return (
    <>
      <nav className="tabs" aria-label="Ways to load together">
        {MODES.map(({ id, label }) => (
          <Button key={id} aria-current={mode === id ? 'page' : undefined} onClick={() => setMode(id)}>
            {label}
          </Button>
        ))}
      </nav>
      {mode === 'all' ? (
        <>
          <Intro kind="with" title="Bars that start together">
            The three requests do not depend on each other. The page waits only for the slowest one.
          </Intro>
          <LoadTime load={together} />
        </>
      ) : (
        <>
          <Intro kind="with" title="One request fails, the page still works">
            Notes always answers with an error 500. <code>Promise.all</code> would reject, and we would lose the three good answers too.{' '}
            <code>Promise.allSettled</code> waits for all of them and gives a result for each one.
          </Intro>
          <PartialDashboard />
        </>
      )}
    </>
  );
}
const together: Load = (signal) =>
  Promise.all([getJson('/api/users', { signal }), getJson('/api/posts', { signal }), getJson('/api/details', { signal })]);

/** Never rejects: each result is { status: 'fulfilled', value } or { status: 'rejected', reason }. */
const togetherSettled = (signal: AbortSignal) =>
  Promise.allSettled([
    getJson('/api/users', { signal }) as Promise<DemoUser[]>,
    getJson('/api/posts', { signal }) as Promise<DemoPost[]>,
    getJson('/api/details', { signal }) as Promise<DetailsText>,
    getJson('/api/notes?query=broken', { signal }) as Promise<Note[]>, // the server always answers 500
  ]);

interface Settled {
  results: Awaited<ReturnType<typeof togetherSettled>>;
  ms: number;
}

function PartialDashboard() {
  const [settled, setSettled] = useState<Settled | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const start = performance.now();
    void togetherSettled(controller.signal).then((results) => {
      // An abort does not reject here: it arrives as four 'rejected' results.
      if (!controller.signal.aborted) setSettled({ results, ms: Math.round(performance.now() - start) });
    });
    return () => controller.abort();
  }, []);

  if (!settled) {
    return (
      <Card title="Dashboard data">
        <p className="big-number">Loading…</p>
      </Card>
    );
  }

  const { results, ms } = settled;
  const [users, posts, details, notes] = results;
  const loaded = results.filter((result) => result.status === 'fulfilled').length;

  return (
    <Card title="Dashboard data">
      <p className="big-number">
        {loaded} of {results.length} loaded after {ms} ms
      </p>
      {loaded < results.length && (
        <p className="callout" role="status">
          Partial data: some sections could not be loaded.
        </p>
      )}
      <div className="grid-2">
        <Section title="Users" result={users}>
          {(items) => <ItemList items={items.map(({ id, name }) => ({ id, text: name }))} />}
        </Section>
        <Section title="Posts" result={posts}>
          {(items) => <ItemList items={items.map(({ id, title }) => ({ id, text: title }))} />}
        </Section>
        <Section title="Details" result={details}>
          {({ text }) => <p>{text}</p>}
        </Section>
        <Section title="Notes" result={notes}>
          {(items) => <ItemList items={items.map(({ id, title }) => ({ id, text: title }))} />}
        </Section>
      </div>
      <p className="demo-note">Open the Network tab: four bars start together, and the red one does not stop the others.</p>
    </Card>
  );
}

interface SectionProps<T> {
  title: string;
  result: PromiseSettledResult<T>;
  children: (value: T) => ReactNode;
}

/** Each section shows its own data, or its own error. */
function Section<T>({ title, result, children }: SectionProps<T>) {
  const ok = result.status === 'fulfilled';
  return (
    <section>
      <h3>
        {title} <span className={`badge ${ok ? 'badge-success' : 'badge-danger'}`}>{result.status}</span>
      </h3>
      {ok ? (
        children(result.value)
      ) : (
        <p className="callout callout-danger">
          Could not load {title.toLowerCase()}: {result.reason instanceof Error ? result.reason.message : String(result.reason)}
        </p>
      )}
    </section>
  );
}

function ItemList({ items }: { items: readonly { id: string | number; text: string }[] }) {
  return (
    <ul className="list-plain">
      {items.map(({ id, text }) => (
        <li key={id}>{text}</li>
      ))}
    </ul>
  );
}
