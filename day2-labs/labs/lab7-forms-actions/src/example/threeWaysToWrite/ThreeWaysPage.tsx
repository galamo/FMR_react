import { Suspense, use, useState } from 'react';
import { Card } from '@shared/ui/Card';
import type { Customer } from '@shared/types';
import { getCustomerPromise, newVisitId } from '../customerResource';
import { ActionTier } from './ActionTier';
import { LocalStateTier } from './LocalStateTier';
import { MutationTier } from './MutationTier';

function Ways({ customerPromise }: { customerPromise: Promise<Customer> }) {
  const customer = use(customerPromise);
  return (
    <div className="grid-2" style={{ alignItems: 'start', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
      <Card title="1 · useState + onSubmit">
        <LocalStateTier customer={customer} />
      </Card>
      <Card title="2 · Action + useActionState">
        <ActionTier customer={customer} />
      </Card>
      <Card title="3 · TanStack Query mutation">
        <MutationTier customerId={customer.id} />
      </Card>
    </div>
  );
}

const ROWS = [
  ['Who owns the value while editing', 'your useState', 'the DOM (uncontrolled field)', 'the query cache'],
  ['Pending / error state', 'you write it', 'useActionState / useFormStatus', 'mutation.isPending / isError'],
  ['Other widgets see the change', 'only if you tell them', 'only if you tell them', 'yes: every reader of the key'],
  ['Optimistic UI', 'by hand', 'useOptimistic', 'onMutate + rollback'],
  ['Choose it when', 'tiny, local, no server', 'a form submit, progressive enhancement', 'the data is shared server state'],
] as const;

export function ThreeWaysPage() {
  const [visit] = useState(newVisitId);
  return (
    <div className="stack" style={{ gap: '1rem' }}>
      <p className="small">
        The same write, “change Grace Hopper’s tier”, three ways. Pick <strong>one owner per write</strong>, never two.
      </p>
      <Suspense fallback={<p className="muted">Loading customer…</p>}>
        <Ways customerPromise={getCustomerPromise('C-2', `three-ways-${visit}`)} />
      </Suspense>
      <table>
        <thead>
          <tr>
            <th scope="col" />
            <th scope="col">useState + onSubmit</th>
            <th scope="col">Action</th>
            <th scope="col">Mutation</th>
          </tr>
        </thead>
        <tbody>
          {ROWS.map(([label, ...cells]) => (
            <tr key={label}>
              <th scope="row">{label}</th>
              {cells.map((c) => (
                <td key={c}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
