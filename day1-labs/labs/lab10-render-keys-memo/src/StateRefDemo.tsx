import { useRef, useState } from 'react';

/** A ref changes without rendering. State changes cause a render. */
export function StateRefDemo() {
  const [count, setCount] = useState(0);
  const renderCount = useRef(0);

  return (
    <section className="card stack" aria-label="State and ref">
      <h2>State and ref</h2>
      <p>
        State count: <span className="count">{count}</span>
      </p>
      <p>
        {/* eslint-disable-next-line react-hooks/refs -- reading a ref during render is the point of this demo */}
        Ref count: <span className="count">{renderCount.current}</span>
      </p>
      <div className="row">
        <button type="button" className="btn btn-primary" onClick={() => setCount((c) => c + 1)}>
          Increment state
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => {
            renderCount.current += 1;
            console.log('ref', renderCount.current);
          }}
        >
          Increment ref
        </button>
      </div>
      <p className="demo-note">The ref count on screen updates only when state renders. The console shows the ref immediately.</p>
    </section>
  );
}
