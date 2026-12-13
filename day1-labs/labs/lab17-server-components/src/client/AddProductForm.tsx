import { useRef } from 'react';
import { useFormStatus } from 'react-dom';

function AddButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn btn-primary" disabled={pending}>
      {pending ? 'Adding…' : 'Add product'}
    </button>
  );
}

/** A client component with a form whose action is the server function (+ revalidate). No hand-written fetch here. */
export function AddProductForm({ action }: { action: (formData: FormData) => Promise<void> }) {
  const formRef = useRef<HTMLFormElement>(null);
  return (
    <form
      ref={formRef}
      className="row"
      style={{ alignItems: 'end' }}
      action={async (formData) => {
        await action(formData);
        formRef.current?.reset();
      }}
    >
      <label className="field" style={{ flex: 1 }}>
        Product name
        <input name="name" />
      </label>
      <AddButton />
    </form>
  );
}
