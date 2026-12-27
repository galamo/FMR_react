import { useState, type FormEvent } from 'react';
import { Button } from '@shared/ui/Button';
import { Field } from '@shared/ui/Field';
import type { Role, User, UserDraft } from '../types';
import { validateUser, type Errors } from '../validation';
import { CheckboxGroup } from './CheckboxGroup';

interface UserFormProps {
  roles: readonly Role[];
  /** The user to edit. Leave it out to create a new user. */
  user?: User;
  onSave: (draft: UserDraft) => Promise<void>;
  onCancel: () => void;
}

export function UserForm({ roles, user, onSave, onCancel }: UserFormProps) {
  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [roleIds, setRoleIds] = useState<readonly string[]>(user?.roleIds ?? []);
  const [errors, setErrors] = useState<Errors<UserDraft>>({});
  const [serverError, setServerError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const draft: UserDraft = { name: name.trim(), email: email.trim(), roleIds };
    const found = validateUser(draft);
    setErrors(found);
    setServerError('');
    if (Object.keys(found).length > 0) return;

    setSaving(true);
    try {
      await onSave(draft);
    } catch (error) {
      setServerError((error as Error).message);
      setSaving(false);
    }
  }

  return (
    <form className="stack" aria-label={user ? `Edit ${user.name}` : 'New user'} onSubmit={handleSubmit} noValidate>
      <Field label="Name" error={errors.name}>
        {(control) => <input {...control} value={name} onChange={(e) => setName(e.target.value)} />}
      </Field>
      <Field label="Email" error={errors.email}>
        {(control) => <input {...control} type="email" value={email} onChange={(e) => setEmail(e.target.value)} />}
      </Field>
      <CheckboxGroup
        legend="Roles"
        options={roles.map((role) => ({ value: role.id, label: role.name }))}
        selected={roleIds}
        onChange={setRoleIds}
        error={errors.roleIds}
      />
      {serverError && (
        <p role="alert" className="callout callout-danger">
          {serverError}
        </p>
      )}
      <div className="row">
        <Button type="submit" variant="primary" disabled={saving}>
          {saving ? 'Saving…' : 'Save user'}
        </Button>
        <Button onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  );
}
