/**
 * Integration · Part 2. One flow through two forms: the new role from RoleForm
 * must appear in UserForm. No unit test can check this, because it needs both forms.
 */
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import { UserManagementPage } from '../../src/app/UserManagementPage';
import { setupMockApi } from '../support/mockApi';

setupMockApi();

it('adds a role and assigns it to a user', async () => {
  const user = userEvent.setup();
  render(<UserManagementPage />);

  // 1. Add the role
  await user.type(await screen.findByLabelText('Role name'), 'Role manager');
  await user.click(screen.getByRole('checkbox', { name: 'Edit roles' }));
  await user.click(screen.getByRole('button', { name: 'Add role' }));
  const rolesList = screen.getByRole('list', { name: 'Roles' });
  expect(await within(rolesList).findByText('Role manager')).toBeInTheDocument();

  // 2. Assign it to Chen, who is only a Viewer
  await user.click(screen.getByRole('button', { name: 'Edit Chen Katz' }));
  await user.click(screen.getByRole('checkbox', { name: 'Role manager' }));
  await user.click(screen.getByRole('button', { name: 'Save user' }));

  // 3. The table shows the new role and the new permission
  expect(await screen.findByText('Chen Katz was saved')).toBeInTheDocument();
  const row = screen.getByRole('row', { name: /Chen Katz/ });
  expect(row).toHaveTextContent('Viewer, Role manager');
  expect(row).toHaveTextContent('View users, Edit roles');
});
