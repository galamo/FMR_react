import { useEffect, useState } from 'react';

const API_BASE: string = import.meta.env.VITE_API_URL ?? '';

/**
 * Pings GET /api/health once. Shows nothing while the API is up, and a clear
 * "start the server" message when it is not (instead of spinners that never end).
 */
export function ApiStatus() {
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API_BASE}/api/health`, { signal: controller.signal })
      .then((res) => res.json())
      .then((body: unknown) => setOffline(!(typeof body === 'object' && body !== null && 'ok' in body)))
      .catch((error: unknown) => {
        if (!(error instanceof DOMException && error.name === 'AbortError')) setOffline(true);
      });
    return () => controller.abort();
  }, []);

  if (!offline) return null;
  return (
    <div role="alert" className="callout callout-danger" style={{ margin: '0 0 1rem' }}>
      <strong>The lab API is not running.</strong> Open a second terminal in the course folder and run <code>npm run api</code>, then reload
      this page.
    </div>
  );
}
