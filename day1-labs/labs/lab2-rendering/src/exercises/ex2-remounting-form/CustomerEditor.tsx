/**
 * Exercise 2: the remounting form (stretch-safe).
 *
 * Bug report 1: "When I start typing a customer's name, the first letter
 *               disappears and the field jumps back to the old name."
 * Bug report 2: "I switched to another customer and the form still shows
 *               the previous customer's name."
 *
 * 1. Reproduce both in the demo (npm run lab2 → Ex 2). Watch mount/unmount.
 * 2. Fix bug 1: keep the form at a stable position in the tree.
 * 3. Fix bug 2 with an INTENTIONAL reset: switching customer should start a fresh form.
 * 4. Write your 3-line explanation in EXPLANATION.md.
 * Done when: npm run test:lab2 -- ex2  passes.
 */
import { useState } from 'react';
import type { Customer } from '@shared/types';
import { Button } from '@shared/ui/Button';
import { useRenderLog } from '../../example/useRenderLog';

interface CustomerEditorProps {
  customers: readonly Customer[];
  onSave: (customer: Customer) => void;
}

export function CustomerEditor({ customers, onSave }: CustomerEditorProps) {
  useRenderLog('CustomerEditor');
  const [customerId, setCustomerId] = useState(customers[0]?.id ?? '');
  const [isDirty, setIsDirty] = useState(false);
  const customer = customers.find((c) => c.id === customerId);

  if (!customer) return <p>No customers.</p>;

  return (
    <section className="card stack" aria-label="Customer editor">
      <label className="field">
        Customer
        <select
          value={customerId}
          onChange={(e) => {
            setCustomerId(e.target.value);
            setIsDirty(false);
          }}
        >
          {customers.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>

      {isDirty ? (
        <div className="stack">
          <p role="status" className="callout">
            Unsaved changes
          </p>
          <CustomerForm
            customer={customer}
            onDirty={() => setIsDirty(true)}
            onSave={(updated) => {
              onSave(updated);
              setIsDirty(false);
            }}
          />
        </div>
      ) : (
        <CustomerForm
          customer={customer}
          onDirty={() => setIsDirty(true)}
          onSave={(updated) => {
            onSave(updated);
            setIsDirty(false);
          }}
        />
      )}
    </section>
  );
}

interface CustomerFormProps {
  customer: Customer;
  onDirty: () => void;
  onSave: (customer: Customer) => void;
}

function CustomerForm({ customer, onDirty, onSave }: CustomerFormProps) {
  useRenderLog('CustomerForm', customer.id);
  // Initial values come from props ONCE, when this component mounts.
  const [name, setName] = useState(customer.name);
  const [email, setEmail] = useState(customer.email);

  return (
    <form
      className="stack"
      onSubmit={(e) => {
        e.preventDefault();
        onSave({ ...customer, name, email });
      }}
    >
      <label className="field">
        Name
        <input
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            onDirty();
          }}
        />
      </label>
      <label className="field">
        Email
        <input
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            onDirty();
          }}
        />
      </label>
      <Button type="submit" variant="primary">
        Save
      </Button>
    </form>
  );
}
