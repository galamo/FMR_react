import { useState, type FormEvent } from 'react';
import { Button } from '@shared/ui/Button';
import { Field } from '@shared/ui/Field';
import { PERMISSION_LABELS, PERMISSIONS, type Permission, type Role, type RoleDraft } from '../types';
import { validateRole, type Errors } from '../validation';
import { CheckboxGroup } from './CheckboxGroup';

interface RoleFormProps {
  roles: readonly Role[];
  onSave: (draft: RoleDraft) => Promise<void>;
}

export function RoleForm({ roles, onSave }: RoleFormProps) {
  const [name, setName] = useState('');
  const [permissions, setPermissions] = useState<readonly Permission[]>([]);
  const [errors, setErrors] = useState<Errors<RoleDraft>>({});
  const [serverError, setServerError] = useState('');

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const draft: RoleDraft = { name: name.trim(), permissions };
    const found = validateRole(draft, roles);
    setErrors(found);
    setServerError('');
    if (Object.keys(found).length > 0) return;

    try {
      await onSave(draft);
      setName('');
      setPermissions([]);
    } catch (error) {
      setServerError((error as Error).message);
    }
  }

  return (
    <form className="stack" aria-label="New role" onSubmit={handleSubmit} noValidate>
      <Field label="Role name" error={errors.name}>
        {(control) => <input {...control} value={name} onChange={(e) => setName(e.target.value)} />}
      </Field>
      <CheckboxGroup
        legend="Permissions"
        options={PERMISSIONS.map((value) => ({ value, label: PERMISSION_LABELS[value] }))}
        selected={permissions}
        onChange={setPermissions}
        error={errors.permissions}
      />
      {serverError && (
        <p role="alert" className="callout callout-danger">
          {serverError}
        </p>
      )}
      <div className="row">
        <Button type="submit" variant="primary">
          Add role
        </Button>
      </div>
    </form>
  );
}
