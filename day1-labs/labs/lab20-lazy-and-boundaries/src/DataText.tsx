import { use, useEffect, useState } from 'react';
import { loadDetails } from './loadDetails';

/** ✅ Created once at module scope. Data Suspense with use(): no lazy(), no resource.read(). */
const detailsPromise = loadDetails();

export function DataText() {
  const text = use(detailsPromise);
  return <p className="big-number">{text}</p>;
}

/** ❌ The same text fetched in an effect, with its own loading state. */
export function DataTextEffect() {
  const [text, setText] = useState<string | null>(null);
  useEffect(() => {
    let isMounted = true;
    loadDetails().then((t) => isMounted && setText(t));
    return () => {
      isMounted = false;
    };
  }, []);
  return text === null ? <p>Loading data…</p> : <p className="big-number">{text}</p>;
}
