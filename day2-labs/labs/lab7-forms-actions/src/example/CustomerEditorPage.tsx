import { Suspense, useState } from 'react';
import { api } from '@shared/api';
import { customers } from '@shared/data/customers';
import { Button } from '@shared/ui/Button';
import { Card } from '@shared/ui/Card';
import { CustomerEditor } from './CustomerEditor';
import { CustomerSummary } from './CustomerSummary';
import { getCustomerPromise, getOrderNotesPromise, newVisitId } from './customerResource';
import { OrderNotes } from './OrderNotes';

export function CustomerEditorPage() {
  const [customerId, setCustomerId] = useState('C-1');
  const [version, setVersion] = useState(0); // bumped after a save → a new promise → fresh summary
  const [pageVisit, setPageVisit] = useState(newVisitId) // new on every visit and every "Reset data";
  // Two readers, two promises: the form loads once per visit; the summary reloads after each save.
  const editorPromise = getCustomerPromise(customerId, `edit-${pageVisit}`);
  const savedPromise = getCustomerPromise(customerId, `saved-${pageVisit}-${version}`);
  const notesPromise = getOrderNotesPromise('ORD-2041', pageVisit);

  return (
    <div className="stack" style={{ gap: '1rem' }}>
      <div className="row">
        <label className="row">
          Customer
          <select value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.id} · {c.name}
              </option>
            ))}
          </select>
        </label>
        <Button
          onClick={async () => {
            await api.resetData();
            setVersion((v) => v + 1);
            setPageVisit(newVisitId());
          }}
        >
          Reset data
        </Button>
      </div>
      <div className="grid-2" style={{ alignItems: 'start' }}>
        <Card title="Edit customer (form Action)">
          <Suspense fallback={<p className="muted">Loading form…</p>}>
            {/* key: another customer (or a data reset) starts a fresh form, with a fresh useActionState */}
            <CustomerEditor key={`${customerId}-${pageVisit}`} customerPromise={editorPromise} onSaved={() => setVersion((v) => v + 1)} />
          </Suspense>
        </Card>
        <Card title="Saved on the server (use + Suspense)">
          <Suspense fallback={<div className="skeleton" style={{ height: '6rem' }} aria-label="Loading saved customer" />}>
            <CustomerSummary customerPromise={savedPromise} />
          </Suspense>
          <p className="small muted">Reloads after every successful save: a new promise is created, the old one stays cached.</p>
        </Card>
      </div>
      <Card title="Order ORD-2041 · notes (useOptimistic)">
        <Suspense fallback={<p className="muted">Loading notes…</p>}>
          <OrderNotes key={pageVisit} orderId="ORD-2041" notesPromise={notesPromise} />
        </Suspense>
      </Card>
    </div>
  );
}
