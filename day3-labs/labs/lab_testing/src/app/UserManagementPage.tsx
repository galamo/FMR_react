import { useState } from 'react';
import { Button } from '@shared/ui/Button';
import { Card } from '@shared/ui/Card';
import { RemoveUserDialog } from './components/RemoveUserDialog';
import { RoleForm } from './components/RoleForm';
import { UserForm } from './components/UserForm';
import { UsersTable } from './components/UsersTable';
import { PERMISSION_LABELS, type User } from './types';
import { useUserManagement } from './useUserManagement';

/** The page shows the table and at most one panel: a new user, an edited user, or a question. */
type Panel = { kind: 'create' } | { kind: 'edit'; user: User } | { kind: 'remove'; user: User } | null;

export function UserManagementPage() {
  const { status, users, roles, retry, createUser, updateUser, removeUser, createRole } = useUserManagement();
  const [panel, setPanel] = useState<Panel>(null);
  const [message, setMessage] = useState('');

  const open = (next: Panel) => {
    setPanel(next);
    setMessage('');
  };
  const finish = (text: string) => {
    setPanel(null);
    setMessage(text);
  };

  if (status === 'loading') return <p>Loading users…</p>;
  if (status === 'error') {
    return (
      <div role="alert" className="callout callout-danger stack">
        Could not load the users.
        <div>
          <Button onClick={retry}>Try again</Button>
        </div>
      </div>
    );
  }

  return (
    <>
      <p role="status" className={message ? 'callout callout-success' : 'sr-only'}>
        {message}
      </p>

      <Card
        title="Users"
        actions={
          <Button variant="primary" onClick={() => open({ kind: 'create' })}>
            New user
          </Button>
        }
      >
        <UsersTable
          users={users}
          roles={roles}
          onEdit={(user) => open({ kind: 'edit', user })}
          onRemove={(user) => open({ kind: 'remove', user })}
        />
      </Card>

      {panel?.kind === 'create' && (
        <Card title="New user">
          <UserForm
            roles={roles}
            onCancel={() => open(null)}
            onSave={async (draft) => {
              await createUser(draft);
              finish(`${draft.name} was added`);
            }}
          />
        </Card>
      )}

      {panel?.kind === 'edit' && (
        <Card title={`Edit ${panel.user.name}`}>
          <UserForm
            key={panel.user.id}
            user={panel.user}
            roles={roles}
            onCancel={() => open(null)}
            onSave={async (draft) => {
              await updateUser(panel.user.id, draft);
              finish(`${draft.name} was saved`);
            }}
          />
        </Card>
      )}

      {panel?.kind === 'remove' && (
        <RemoveUserDialog
          key={panel.user.id}
          user={panel.user}
          onCancel={() => open(null)}
          onConfirm={async () => {
            await removeUser(panel.user.id);
            finish(`${panel.user.name} was removed`);
          }}
        />
      )}

      <div className="grid-2">
        <Card title="Roles">
          <ul aria-label="Roles" className="list-plain">
            {roles.map((role) => (
              <li key={role.id}>
                <strong>{role.name}</strong>{' '}
                <span className="muted">{role.permissions.map((p) => PERMISSION_LABELS[p]).join(', ')}</span>
              </li>
            ))}
          </ul>
        </Card>
        <Card title="New role">
          <RoleForm
            roles={roles}
            onSave={async (draft) => {
              await createRole(draft);
              finish(`Role ${draft.name} was added`);
            }}
          />
        </Card>
      </div>
    </>
  );
}
