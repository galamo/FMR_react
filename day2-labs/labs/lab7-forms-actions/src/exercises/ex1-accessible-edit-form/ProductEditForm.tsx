/**
 * Exercise 1: an accessible product edit form.
 *
 * Bug reports:
 *  - "A screen reader says 'edit text, blank' for two of the fields."   (no labels)
 *  - "When I make a mistake, the red text doesn't say which field."     (errors not linked)
 *  - "I double-clicked Save and it saved twice."                         (button not disabled)
 *  - "The save failed and everything I typed was gone."
 *
 * 1. Write saveProduct (saveProduct.ts): a form Action returning a typed ProductFormState.
 * 2. Switch to <form action={formAction}> with useActionState. Delete the five useStates and onSubmit.
 * 3. Build a SubmitButton with useFormStatus: disabled and "Saving…" while pending.
 * 4. Label every input. Link each error: aria-invalid + aria-describedby → the error's id.
 *    Show a failed save in role="alert", a success in role="status" ("Saved").
 * 5. Keep the typed values after a failed save (defaultValue from state.values).
 * Done when: npm run test:lab7 -- ex1  passes.
 */
import { useState, type FormEvent } from 'react';
import { api } from '@shared/api';
import type { Product } from '@shared/types';

export function ProductEditForm({ product }: { product: Product }) {
  const [name, setName] = useState(product.name);
  const [price, setPrice] = useState((product.price.amountCents / 100).toFixed(2));
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSaving(true); // ❌ never used to disable the button
    setSaved(false);
    if (!name.trim()) {
      setError('Required'); // ❌ which field?
      return;
    }
    try {
      await api.updateProduct('acme', product.sku, { name, priceCents: Math.round(Number(price) * 100) });
      setSaved(true);
      setError(null);
    } catch {
      setError('Something went wrong');
      setName(product.name); // ❌ throws away what the user typed
      setPrice((product.price.amountCents / 100).toFixed(2));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="stack" noValidate>
      <input placeholder="Product name" value={name} onChange={(e) => setName(e.target.value)} />
      <input placeholder="Price" value={price} onChange={(e) => setPrice(e.target.value)} />
      {error && <p style={{ color: 'red' }}>{error}</p>}
      {saved && <p>Saved</p>}
      <button type="submit" className="btn btn-primary">
        Save
      </button>
    </form>
  );
}
