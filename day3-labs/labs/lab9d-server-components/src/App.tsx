import type { ComponentType, ReactNode } from 'react';
import '@shared/ui/styles.css';
import { ClientFetchPage, FlowPage, HydrationPage, ServerFunctionPage, ServerOrdersPage } from './pages/pages';

type Demos = Record<string, ComponentType>;
const exercises: Demos = import.meta.glob<ComponentType>('./exercises/*/demo.tsx', { eager: true, import: 'default' });
const solutions: Demos = import.meta.glob<ComponentType>('../solutions/*/demo.tsx', { eager: true, import: 'default' });

interface Page {
  path: string;
  label: string;
  group: string;
  render: (url: URL) => ReactNode;
}

function demoPages(demos: Demos, group: string): Page[] {
  return Object.entries(demos).map(([file, Demo]) => {
    const folder = file.split('/').at(-2) ?? file;
    const label = folder.replace(/^ex(\d)-/, 'Ex $1 · ').replace(/-/g, ' ');
    return { path: `/${group.toLowerCase()}/${folder}`, label, group, render: () => <Demo /> };
  });
}

const pages: Page[] = [
  { path: '/without-client-fetch', label: 'Client fetch', group: 'Without', render: () => <ClientFetchPage /> },
  { path: '/with-server-component', label: 'Server Component', group: 'With', render: () => <ServerOrdersPage /> },
  { path: '/with-server-function', label: 'Server Function', group: 'With', render: () => <ServerFunctionPage /> },
  { path: '/hydration', label: 'Hydration', group: 'Compare', render: (url) => <HydrationPage url={url} /> },
  { path: '/flow', label: 'How it runs', group: 'Flow', render: () => <FlowPage /> },
  ...demoPages(exercises, 'Exercises'),
  ...demoPages(solutions, 'Solutions'),
];

/** The whole page, <html> included, is a Server Component. Links are normal page loads. */
export function App({ url }: { url: URL }) {
  const active = pages.find((page) => page.path === url.pathname) ?? pages[0]!;
  const groups = [...new Set(pages.map((page) => page.group))];

  return (
    <html lang="en">
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Lab 9d · Server Components</title>
      </head>
      <body>
        <div className="lab-shell">
          <header className="lab-header">
            <div>
              <h1>Lab 9d · Server Components</h1>
              <p className="lab-subtitle">Server Components, Server Functions and hydration, with a real server</p>
            </div>
            <nav aria-label="Lab sections" className="lab-nav">
              {groups.map((group) => (
                <div key={group} className="lab-nav-group">
                  <span className="lab-nav-label">{group}</span>
                  {pages
                    .filter((page) => page.group === group)
                    .map((page) => (
                      <a key={page.path} href={page.path} aria-current={page === active ? 'page' : undefined}>
                        {page.label}
                      </a>
                    ))}
                </div>
              ))}
            </nav>
          </header>
          <main className="lab-main">{active.render(url)}</main>
        </div>
      </body>
    </html>
  );
}
