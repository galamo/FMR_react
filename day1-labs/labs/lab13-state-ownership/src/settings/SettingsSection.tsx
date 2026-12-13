import type { ReactNode } from 'react';
import { Preview } from './Preview';
import { SettingsForm } from './SettingsForm';
import { SettingsProvider } from './SettingsProvider';

export function SettingsSection() {
  return (
    <section className="card stack" aria-label="Settings">
      <h2>
        Settings <span className="badge badge-success">useReducer + Context</span>
      </h2>
      <SettingsProvider>
        <SettingsForm />
        <Layout>
          <Preview />
        </Layout>
      </SettingsProvider>
    </section>
  );
}

/** A middle layer that knows nothing about settings. With context, it does not have to. */
function Layout({ children }: { children: ReactNode }) {
  return <div className="callout callout-info">{children}</div>;
}
