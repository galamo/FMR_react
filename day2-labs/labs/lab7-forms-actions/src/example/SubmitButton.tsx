import type { ReactNode } from 'react';
import { useFormStatus } from 'react-dom';

/**
 * Reads the pending state of the <form> it is rendered in. It must be a CHILD of that form:
 * useFormStatus in the component that renders the <form> sees nothing.
 */
export function SubmitButton({ children, pendingText = 'Saving…' }: { children: ReactNode; pendingText?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn btn-primary" disabled={pending} aria-disabled={pending}>
      {pending ? pendingText : children}
    </button>
  );
}
