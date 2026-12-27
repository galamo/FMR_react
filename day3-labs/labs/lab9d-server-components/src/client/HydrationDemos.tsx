'use client';

import { Suspense, use, useState } from 'react';
import { browser } from 'react-dom';
import { Button } from '@shared/ui/Button';
import { useHydrationProblem } from './hydrationReport';

export function LikeButton() {
  const [likes, setLikes] = useState(0);
  return (
    <Button variant="primary" onClick={() => setLikes(likes + 1)}>
      Like ({likes})
    </Button>
  );
}

/** The time with milliseconds, for example 14:05:09.123 */
function now() {
  return new Date().toISOString().slice(11, 23);
}

/** Wrong: the server and the browser print a different time. */
export function BrokenClock() {
  return <p className="big-number">{now()}</p>;
}

function BrowserClock() {
  use(browser()); // on the server: show the Suspense fallback. In the browser: carry on.
  return <p className="big-number">{now()}</p>;
}

/** Right: say that this part only exists in the browser. */
export function FixedClock() {
  return (
    <Suspense fallback={<p className="big-number">--:--:--</p>}>
      <BrowserClock />
    </Suspense>
  );
}

export function HydrationReport() {
  const problem = useHydrationProblem();
  if (!problem) return <p className="callout callout-success">React found no mismatch on this page.</p>;
  return (
    <p className="callout callout-danger" role="alert">
      React says: {problem}
    </p>
  );
}
