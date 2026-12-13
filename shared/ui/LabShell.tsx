import { useEffect, useState, type ComponentType, type ReactNode } from 'react';
import { ApiStatus } from './ApiStatus';
import './styles.css';

/** Nav groups, in display order. Labs 5–8 use Without / With / Compare / Flow. */
export const LAB_GROUPS = ['Without', 'With', 'Compare', 'Flow', 'Example', 'Exercises', 'Solutions'] as const;
export type LabGroup = (typeof LAB_GROUPS)[number];

export interface LabRoute {
  path: string;
  label: string;
  group: LabGroup;
  render: () => ReactNode;
}

interface LabShellProps {
  title: string;
  subtitle: string;
  routes: readonly LabRoute[];
  /** The lab calls the Express API (npm run api): show a banner when it is not running. */
  usesApi?: boolean;
}

function readHash(): string {
  return window.location.hash.replace(/^#\/?/, '');
}

/** The current hash path (`#/lazy/reports` → `lazy/reports`), kept in sync with `hashchange`. */
export function useHashPath(): string {
  const [path, setPath] = useState(readHash);

  useEffect(() => {
    const onHashChange = () => setPath(readHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  return path;
}

/**
 * Tiny hash router for the lab pages (React Router comes on Day 4).
 * `key={active.path}` remounts the page when you switch routes, so every
 * page starts with fresh state.
 */
export function LabShell({ title, subtitle, routes, usesApi = false }: LabShellProps) {
  const path = useHashPath();

  // `lazy/reports` still belongs to the `lazy` route: pages may have their own sub-routes.
  const active = routes.find((r) => path === r.path || path.startsWith(r.path + '/')) ?? routes[0];
  const groups = LAB_GROUPS
    .map((group) => ({ group, items: routes.filter((r) => r.group === group) }))
    .filter((g) => g.items.length > 0);

  return (
    <div className="lab-shell">
      <header className="lab-header">
        <div>
          <h1>{title}</h1>
          <p className="lab-subtitle">{subtitle}</p>
        </div>
        <nav aria-label="Lab sections" className="lab-nav">
          {groups.map(({ group, items }) => (
            <div key={group} className="lab-nav-group">
              <span className="lab-nav-label">{group}</span>
              {items.map((route) => (
                <a
                  key={route.path}
                  href={`#/${route.path}`}
                  aria-current={route === active ? 'page' : undefined}
                >
                  {route.label}
                </a>
              ))}
            </div>
          ))}
        </nav>
      </header>
      <main className="lab-main" key={active?.path}>
        {usesApi && <ApiStatus />}
        {active ? active.render() : <p>No pages found.</p>}
      </main>
    </div>
  );
}

/**
 * Turn `import.meta.glob('./exercises/* /demo.tsx', { eager: true, import: 'default' })`
 * into routes. Solutions are gitignored until published, so the solutions glob is
 * simply empty on student machines.
 */
export function routesFromDemos(
  modules: Record<string, ComponentType>,
  group: 'Exercises' | 'Solutions',
): LabRoute[] {
  return Object.entries(modules)
    .map(([file, Demo]) => {
      const folder = file.split('/').at(-2) ?? file;
      const prefix = group === 'Solutions' ? 'solution-' : '';
      const label = folder.replace(/^ex(\d)-/, 'Ex $1 · ').replace(/-/g, ' ');
      return { path: prefix + folder, label, group, render: () => <Demo /> };
    })
    .sort((a, b) => a.path.localeCompare(b.path));
}
