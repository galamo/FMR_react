import { useRef, useState } from 'react';

/** Remembers when each tab click HAPPENED vs when React got to handle it. */
export function useClickLog() {
  const [entries, setEntries] = useState<string[]>([]);
  const seq = useRef(0);
  const log = (label: string, eventTime: number) => {
    // event.timeStamp is when the browser saw the click; performance.now() is when our handler ran.
    const waited = Math.round(performance.now() - eventTime);
    seq.current += 1;
    const line = `#${seq.current} ${label}: handler ran ${waited} ms after the click`;
    setEntries((e) => [line, ...e].slice(0, 6));
  };
  return { entries, log };
}

export function ClickLogView({ entries }: { entries: readonly string[] }) {
  return (
    <ol className="list-plain small" style={{ fontFamily: 'ui-monospace, monospace' }} aria-label="Click log">
      {entries.length === 0 && <li className="muted">Click: Orders, then Contact right away.</li>}
      {entries.map((e) => (
        <li key={e} style={{ color: /\b([1-9]\d{2,})\b ms/.test(e) ? 'var(--danger)' : undefined }}>
          {e}
        </li>
      ))}
    </ol>
  );
}
