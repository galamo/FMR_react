import { useState } from 'react';
import { flushSync } from 'react-dom';
import { Button } from '@shared/ui/Button';
import { logInteraction } from './renderLogStore';
import { useRenderLog } from './useRenderLog';

/**
 * Automatic batching (React 18+): several setState calls in the same event,
 * timeout, promise or native handler produce ONE render. flushSync opts out.
 */
export function BatchingDemo() {
  const renders = useRenderLog('BatchingDemo');
  const [a, setA] = useState(0);
  const [b, setB] = useState(0);
  const [c, setC] = useState(0);

  function bumpAll() {
    setA((x) => x + 1);
    setB((x) => x + 1);
    setC((x) => x + 1);
  }

  return (
    <section className="card stack" aria-label="Batching">
      <h2>Batching</h2>
      <p className="small muted">
        a={a} b={b} c={c} · renders so far: {renders}. Predict how many renders each button causes, then check the
        timeline.
      </p>
      <div className="row">
        <Button
          onClick={() => {
            logInteraction('3 × setState in a click handler');
            bumpAll();
          }}
        >
          3 setStates in handler
        </Button>
        <Button
          onClick={() => {
            logInteraction('3 × setState in setTimeout');
            setTimeout(bumpAll, 0);
          }}
        >
          3 setStates in setTimeout
        </Button>
        <Button
          onClick={() => {
            logInteraction('3 × setState after await');
            void Promise.resolve().then(bumpAll);
          }}
        >
          3 setStates after await
        </Button>
        <Button
          onClick={() => {
            logInteraction('3 × flushSync(setState)');
            flushSync(() => setA((x) => x + 1));
            flushSync(() => setB((x) => x + 1));
            flushSync(() => setC((x) => x + 1));
          }}
        >
          3 × flushSync
        </Button>
      </div>
    </section>
  );
}
