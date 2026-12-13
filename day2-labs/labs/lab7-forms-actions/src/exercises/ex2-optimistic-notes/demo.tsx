import { Suspense, use, useState } from 'react';
import { api, failNext } from '@shared/api';
import type { OrderNote } from '@shared/contracts/day2';
import { Button } from '@shared/ui/Button';
import { Card } from '@shared/ui/Card';
import { NotesPanel } from './NotesPanel';

function Loaded({ promise }: { promise: Promise<OrderNote[]> }) {
  return <NotesPanel orderId="ORD-2041" initialNotes={use(promise)} />;
}

export default function Ex2Demo() {
  const [promise, setPromise] = useState(() => api.listOrderNotes('ORD-2041'));
  return (
    <Card
      title="Ex 2 · Optimistic notes on ORD-2041"
      actions={
        <>
          <Button onClick={() => failNext('POST /orders/:id/notes')}>Fail the next note</Button>
          <Button onClick={() => api.resetData().then(() => setPromise(api.listOrderNotes('ORD-2041')))}>Reset data</Button>
        </>
      }
    >
      <Suspense fallback={<p className="muted">Loading notes…</p>}>
        <Loaded key={String(promise)} promise={promise} />
      </Suspense>
      <p className="small muted">Saving a note takes 900 ms on the server. Watch DevTools → Network.</p>
    </Card>
  );
}
