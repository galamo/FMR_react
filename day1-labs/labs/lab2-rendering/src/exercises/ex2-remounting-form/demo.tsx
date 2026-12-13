import { useState } from 'react';
import { customers as initialCustomers } from '@shared/data/customers';
import type { Customer } from '@shared/types';
import { RenderTimeline } from '../../example/RenderTimeline';
import { CustomerEditor } from './CustomerEditor';

export default function Ex2Demo() {
  const [customers, setCustomers] = useState<readonly Customer[]>(initialCustomers);

  return (
    <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: 'minmax(0, 2fr) minmax(280px, 1fr)', alignItems: 'start' }}>
      <div className="stack">
        <div className="callout callout-info">
          Type in <strong>Name</strong>. Then switch customer without typing. Watch <code>CustomerForm</code> mount/unmount in
          the timeline.
        </div>
        <CustomerEditor
          customers={customers}
          onSave={(updated) => setCustomers((list) => list.map((c) => (c.id === updated.id ? updated : c)))}
        />
      </div>
      <RenderTimeline />
    </div>
  );
}
