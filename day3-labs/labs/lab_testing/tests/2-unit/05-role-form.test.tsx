/**
 * Part 5 · Another form. This one stays open after a save, so it must become empty again.
 */
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { RoleForm } from '../../src/app/components/RoleForm';
import { roles } from '../support/testData';

function setup() {
  const onSave = vi.fn().mockResolvedValue(undefined);
  render(<RoleForm roles={roles} onSave={onSave} />);
  return { user: userEvent.setup(), onSave, add: screen.getByRole('button', { name: 'Add role' }) };
}

describe('RoleForm', () => {
  it('sends the new role to onSave and clears the form', async () => {
    const { user, onSave, add } = setup();

    await user.type(screen.getByLabelText('Role name'), 'Support');
    await user.click(screen.getByRole('checkbox', { name: 'View users' }));
    await user.click(add);

    expect(onSave).toHaveBeenCalledExactlyOnceWith({ name: 'Support', permissions: ['users:read'] });
    expect(screen.getByLabelText('Role name')).toHaveValue('');
    expect(screen.getByRole('checkbox', { name: 'View users' })).not.toBeChecked();
  });

  it('shows the errors and does not save an empty form', async () => {
    const { user, onSave, add } = setup();
    await user.click(add);
    expect(screen.getByText('Enter a role name')).toBeInTheDocument();
    expect(screen.getByText('Choose at least one permission')).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();
  });

  it('shows the server error and keeps what the user typed', async () => {
    const { user, onSave, add } = setup();
    onSave.mockRejectedValue(new Error('Server error'));

    await user.type(screen.getByLabelText('Role name'), 'Support');
    await user.click(screen.getByRole('checkbox', { name: 'View users' }));
    await user.click(add);

    expect(await screen.findByRole('alert')).toHaveTextContent('Server error');
    expect(screen.getByLabelText('Role name')).toHaveValue('Support');
  });
});
