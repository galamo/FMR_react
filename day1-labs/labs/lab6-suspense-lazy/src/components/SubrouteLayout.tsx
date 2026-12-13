import { useSyncExternalStore, type ReactNode } from 'react';
import { useHashPath } from '@shared/ui/LabShell';
import { moduleLog } from '../moduleLog';

export const SUBPAGES = [
  { path: '', label: 'Overview' },
  { path: 'reports', label: 'Reports' },
  { path: 'analytics', label: 'Analytics' },
  { path: 'settings', label: 'Settings' },
] as const;

export type Subpage = (typeof SUBPAGES)[number]['path'];

interface SubrouteLayoutProps {
  /** The lab route this layout lives under, e.g. `with-lazy` → `#/with-lazy/reports`. */
  base: string;
  intro: ReactNode;
  /** Optional hover handler per link (used for prefetching). */
  onHover?: (sub: Subpage) => void;
  children: (sub: Subpage) => ReactNode;
}

/** A nested router: `#/<base>/<sub>`. Sub-nav + outlet + the module log. */
export function SubrouteLayout({ base, intro, onHover, children }: SubrouteLayoutProps) {
  const path = useHashPath();
  const rest = path.slice(base.length + 1);
  const sub: Subpage = SUBPAGES.find((p) => p.path === rest)?.path ?? '';
  const log = useSyncExternalStore(moduleLog.subscribe, moduleLog.getSnapshot);

  return (
    <div className="grid-2" style={{ gridTemplateColumns: 'minmax(0, 2fr) minmax(260px, 1fr)', alignItems: 'start' }}>
      <div className="stack" style={{ gap: '1rem' }}>
        {intro}
        <nav aria-label="Sub-routes" className="tabs">
          {SUBPAGES.map((p) => (
            <a
              key={p.path}
              className="btn"
              href={`#/${base}${p.path ? '/' + p.path : ''}`}
              aria-current={p.path === sub ? 'page' : undefined}
              onMouseEnter={() => onHover?.(p.path)}
              onFocus={() => onHover?.(p.path)}
            >
              {p.label}
            </a>
          ))}
        </nav>
        {children(sub)}
      </div>

      <section className="card stack" aria-label="Module log">
        <h2>Module log</h2>
        <p className="small muted">When each module was requested and evaluated (ms since page load). Reload the page to start over.</p>
        <ol className="list-plain small" style={{ fontFamily: 'ui-monospace, monospace' }}>
          {log.map((e) => (
            <li key={e.id} style={{ color: e.kind === 'request' ? 'var(--warning)' : e.kind === 'eval' ? 'var(--success)' : 'var(--muted)' }}>
              {String(e.at).padStart(5, ' ')} ms · {e.text}
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}

export function Overview({ mode }: { mode: 'eager' | 'lazy' }) {
  return (
    <section className="card stack" aria-label="Overview">
      <h2>Overview</h2>
      <p>
        This sub-page is tiny and lives in the main bundle in both versions. Now open <strong>Reports</strong>, <strong>Analytics</strong> and{' '}
        <strong>Settings</strong> and watch the module log.
      </p>
      <p className="small muted">
        {mode === 'eager'
          ? 'Eager: all three heavy modules were evaluated before this page rendered, even if you never open them.'
          : 'Lazy: each heavy module is fetched and evaluated the first time you open its sub-route, then cached.'}
      </p>
    </section>
  );
}

export function PageSkeleton({ name }: { name: string }) {
  return (
    <section className="card stack" aria-busy="true" aria-label={`Loading ${name}`}>
      <h2>
        <span className="spinner" /> Loading {name} chunk…
      </h2>
      <div className="skeleton" style={{ height: 18, width: '60%' }} />
      <div className="skeleton" style={{ height: 120 }} />
      <p className="small muted">
        This is the <code>&lt;Suspense fallback&gt;</code>. The sub-nav above stays interactive.
      </p>
    </section>
  );
}
