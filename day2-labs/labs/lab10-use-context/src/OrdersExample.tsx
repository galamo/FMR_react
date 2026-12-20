import { useState } from 'react';
import { Intro } from '@shared/ui/LabInfo';
import { tenantNames, type Tenant } from './example/OrderViews';
import { WithoutContext } from './example/WithoutContext';
import { WithContext } from './example/WithContext';

export function OrdersExample({ variant }: { variant: 'props' | 'context' }) {
  const [tenant, setTenant] = useState<Tenant>('acme');
  const usesContext = variant === 'context';

  return (
    <>
      {usesContext ? (
        <Intro kind="with" title="One provider wraps both branches">
          The parent passes <code>tenant</code> to the wrapper. The filter button and the results each read the
          nearest provider with <code>useContext</code>; the workspace and sidebar pass no filter props.
        </Intro>
      ) : (
        <Intro kind="without" title="The same filter is passed through three levels">
          <code>WithoutContext</code> → <code>OrdersWorkspace</code> → <code>OrdersSidebar</code> → <code>StatusToggle</code>.
          The workspace and sidebar forward data they never use.
        </Intro>
      )}
      <div className="card">
        <label className="row">
          Workspace tenant
          <select value={tenant} onChange={(event) => setTenant(event.currentTarget.value === 'globex' ? 'globex' : 'acme')}>
            <option value="acme">{tenantNames.acme}</option>
            <option value="globex">{tenantNames.globex}</option>
          </select>
        </label>
        <p className="demo-note">Switch tenants with the filter on. The orders change, but your filter stays on.</p>
      </div>
      {usesContext ? <WithContext tenant={tenant} /> : <WithoutContext tenant={tenant} />}
    </>
  );
}
