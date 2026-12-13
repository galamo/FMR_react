import { useFormStatus } from 'react-dom';

/** A CHILD of the <form>: useFormStatus reads the status of the form that renders it. */
export function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn btn-primary" disabled={pending}>
      {pending ? 'Saving…' : 'Save'}
    </button>
  );
}
