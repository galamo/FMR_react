import type { ReactNode } from 'react';

export interface LabInfoProps {
  /** One or two sentences: what the example teaches. */
  what: ReactNode;
  /** "Try this" steps, in order. */
  steps?: readonly ReactNode[];
  /** [file, what it shows] pairs, relative to the lab folder. */
  files?: readonly (readonly [string, string])[];
  /** Extra notes (limits of the demo, links to other labs…). */
  notes?: readonly ReactNode[];
}

/** "About this example" card, shown on every Flow page of Labs 9–21. */
export function LabInfo({ what, steps = [], files = [], notes = [] }: LabInfoProps) {
  return (
    <section className="card lab-info" aria-label="About this example">
      <h2>About this example</h2>
      <p className="lab-info-what">{what}</p>
      <div className="grid-2">
        {steps.length > 0 && (
          <div>
            <h3>Try this</h3>
            <ol>
              {steps.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          </div>
        )}
        {files.length > 0 && (
          <div>
            <h3>Where to look</h3>
            <ul className="list-plain">
              {files.map(([file, desc]) => (
                <li key={file}>
                  <code>{file}</code> <span className="muted">— {desc}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      {notes.map((note, i) => (
        <p key={i} className="callout callout-info small" style={{ marginTop: '0.75rem' }}>
          {note}
        </p>
      ))}
    </section>
  );
}

/** A page intro: red for "without", green for "with". */
export function Intro({ kind, title, children }: { kind: 'without' | 'with' | 'info'; title: ReactNode; children: ReactNode }) {
  const cls = kind === 'without' ? 'callout callout-danger' : kind === 'with' ? 'callout callout-success' : 'callout callout-info';
  return (
    <div className={`${cls} intro`}>
      <strong className="intro-title">{title}</strong>
      <div>{children}</div>
    </div>
  );
}
