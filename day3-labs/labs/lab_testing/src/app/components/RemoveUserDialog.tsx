import { useState } from 'react';
import { Button } from '@shared/ui/Button';
import type { User } from '../types';

interface RemoveUserDialogProps {
  user: User;
  onConfirm: () => Promise<void>;
  onCancel: () => void;
}

export function RemoveUserDialog({ user, onConfirm, onCancel }: RemoveUserDialogProps) {
  const [error, setError] = useState('');

  async function confirm() {
    try {
      await onConfirm();
    } catch (reason) {
      setError((reason as Error).message);
    }
  }

  return (
    <div role="alertdialog" aria-labelledby="remove-title" className="callout callout-danger stack">
      <strong id="remove-title">Remove {user.name}?</strong>
      {error && <p role="alert">{error}</p>}
      <div className="row">
        <Button variant="danger" onClick={confirm}>
          Yes, remove
        </Button>
        <Button onClick={onCancel}>Cancel</Button>
      </div>
    </div>
  );
}
