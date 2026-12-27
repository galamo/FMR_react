import { Button } from '@shared/ui/Button';
import { permissionsOf, rolesOf } from '../permissions';
import { PERMISSION_LABELS, type Role, type User } from '../types';

interface UsersTableProps {
  users: readonly User[];
  roles: readonly Role[];
  onEdit: (user: User) => void;
  onRemove: (user: User) => void;
}

export function UsersTable({ users, roles, onEdit, onRemove }: UsersTableProps) {
  if (users.length === 0) return <p className="muted">No users yet.</p>;

  return (
    <table aria-label="Users">
      <thead>
        <tr>
          <th scope="col">Name</th>
          <th scope="col">Email</th>
          <th scope="col">Roles</th>
          <th scope="col">Can do</th>
          <th scope="col">Actions</th>
        </tr>
      </thead>
      <tbody>
        {users.map((user) => (
          <tr key={user.id}>
            <th scope="row" style={{ textTransform: 'none', fontSize: 'inherit', color: 'inherit' }}>
              {user.name}
            </th>
            <td>{user.email}</td>
            <td>
              {rolesOf(user, roles)
                .map((role) => role.name)
                .join(', ')}
            </td>
            <td>
              {permissionsOf(user, roles)
                .map((permission) => PERMISSION_LABELS[permission])
                .join(', ')}
            </td>
            <td>
              <div className="row">
                <Button aria-label={`Edit ${user.name}`} onClick={() => onEdit(user)}>
                  Edit
                </Button>
                <Button aria-label={`Remove ${user.name}`} onClick={() => onRemove(user)}>
                  Remove
                </Button>
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
