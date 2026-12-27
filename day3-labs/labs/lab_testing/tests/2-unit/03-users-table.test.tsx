/**
 * Part 3 · A component that only shows props.
 *
 *   render      puts the component in a fake page (jsdom)
 *   screen      searches the page the way a user does: by role, label or text
 *   getBy…      finds one element, and fails if there is none
 *   queryBy…    returns null if there is none: use it to check that something is NOT there
 *   userEvent   clicks and types like a real user
 *   vi.fn()     a fake function that remembers how it was called
 */
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { UsersTable } from '../../src/app/components/UsersTable';
import { makeUser, roles } from '../support/testData';

const ada = makeUser({ id: 'u1', name: 'Ada Cohen', roleIds: ['admin', 'viewer'] });
const ben = makeUser({ id: 'u2', name: 'Ben Levi', email: 'ben@shopops.dev', roleIds: ['viewer'] });

describe('UsersTable', () => {
  it('shows one row per user with email, roles and permissions', () => {
    render(<UsersTable users={[ada, ben]} roles={roles} onEdit={vi.fn()} onRemove={vi.fn()} />);

    const row = screen.getByRole('row', { name: /Ben Levi/ });
    // within searches only inside this row
    expect(within(row).getByText('ben@shopops.dev')).toBeInTheDocument();
    expect(within(row).getByText('Viewer')).toBeInTheDocument();
    expect(within(row).getByText('View users')).toBeInTheDocument();
    expect(screen.getByText('Admin, Viewer')).toBeInTheDocument();
  });

  it('shows a message when there are no users', () => {
    render(<UsersTable users={[]} roles={roles} onEdit={vi.fn()} onRemove={vi.fn()} />);
    expect(screen.getByText('No users yet.')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it('tells the parent which user to edit or remove', async () => {
    const user = userEvent.setup();
    const onEdit = vi.fn();
    const onRemove = vi.fn();
    render(<UsersTable users={[ada, ben]} roles={roles} onEdit={onEdit} onRemove={onRemove} />);

    await user.click(screen.getByRole('button', { name: 'Edit Ada Cohen' }));
    await user.click(screen.getByRole('button', { name: 'Remove Ben Levi' }));

    expect(onEdit).toHaveBeenCalledExactlyOnceWith(ada);
    expect(onRemove).toHaveBeenCalledExactlyOnceWith(ben);
  });
});
