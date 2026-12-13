import { memo, useRef, useState } from 'react';

function PlainChild({ label }: { label: string }) {
  const renders = useRef(0);
  // eslint-disable-next-line react-hooks/refs -- counting renders during render is the demo
  renders.current += 1;
  return (
    <p>
      {/* eslint-disable-next-line react-hooks/refs -- shown on purpose */}
      Plain child renders: <span className="count">{renders.current}</span> <span className="muted">(label: {label})</span>
    </p>
  );
}

function MemoChildBase({ label }: { label: string }) {
  const renders = useRef(0);
  // eslint-disable-next-line react-hooks/refs -- counting renders during render is the demo
  renders.current += 1;
  return (
    <p>
      {/* eslint-disable-next-line react-hooks/refs -- shown on purpose */}
      Memo child renders: <span className="count">{renders.current}</span> <span className="muted">(label: {label})</span>
    </p>
  );
}

const MemoChild = memo(MemoChildBase);

export function MemoDemo({ withMemo }: { withMemo: boolean }) {
  const [count, setCount] = useState(0);
  const [label, setLabel] = useState<'Alpha' | 'Beta'>('Alpha');

  return (
    <section className="card stack" aria-label="memo">
      <h2>memo</h2>
      <div className="row">
        <button type="button" className="btn btn-primary" onClick={() => setCount((c) => c + 1)}>
          Parent count: {count}
        </button>
        <button type="button" className="btn" onClick={() => setLabel((l) => (l === 'Alpha' ? 'Beta' : 'Alpha'))}>
          Child label: {label}
        </button>
      </div>
      <PlainChild label={label} />
      {withMemo && <MemoChild label={label} />}
      <p className="demo-note">
        {withMemo
          ? 'Parent count re-renders the plain child only.'
          : 'Without memo, every parent update re-renders the child, even though its props did not change.'}
      </p>
    </section>
  );
}
