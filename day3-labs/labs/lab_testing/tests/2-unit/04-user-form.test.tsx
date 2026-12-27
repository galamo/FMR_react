/**
 * Part 4 · A form: state, validation, and an async callback.
 * We test what the user sees and what the parent receives. We never look at useState.
 */
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { UserForm } from '../../src/app/components/UserForm';
import type { User } from '../../src/app/types';
import { makeUser, roles } from '../support/testData';

/** Every test needs the same steps, so they live in one function. */
function setup(editedUser?: User) {
  const onSave = vi.fn().mockResolvedValue(undefined); // a fake save that succeeds
  const onCancel = vi.fn();
  render(<UserForm roles={roles} user={editedUser} onSave={onSave} onCancel={onCancel} />);
  return {
    user: userEvent.setup(),
    onSave,
    onCancel,
    name: screen.getByLabelText('Name'),
    email: screen.getByLabelText('Email'),
    save: screen.getByRole('button', { name: 'Save user' }),
  };
}

describe('UserForm', () => {
  it('sends the new user to onSave, without extra spaces', async () => {
    const { user, onSave, name, email, save } = setup();

    await user.type(name, '  Dan Mor ');
    await user.type(email, 'dan@shopops.dev');
    await user.click(screen.getByRole('checkbox', { name: 'Viewer' }));
    await user.click(save);

    expect(onSave).toHaveBeenCalledExactlyOnceWith({
      name: 'Dan Mor',
      email: 'dan@shopops.dev',
      roleIds: ['viewer'],
    });
  });

  it('shows the errors and does not save an empty form', async () => {
    const { user, onSave, name, save } = setup();

    await user.click(save);

    expect(name).toBeInvalid();
    expect(name).toHaveAccessibleDescription('Enter at least 2 characters');
    expect(screen.getByText('Enter a valid email')).toBeInTheDocument();
    expect(screen.getByText('Choose at least one role')).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();
  });

  it('starts with the data of the edited user, and can remove a role', async () => {
    const { user, onSave, name, save } = setup(makeUser({ roleIds: ['admin', 'viewer'] }));
    expect(name).toHaveValue('Ada Cohen');

    await user.click(screen.getByRole('checkbox', { name: 'Admin' })); // was checked, now it is not
    await user.click(save);

    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ roleIds: ['viewer'] }));
  });

  it('disables the button while it is saving', async () => {
    const { user, onSave, save } = setup(makeUser());
    onSave.mockReturnValue(new Promise(() => {})); // a save that never ends

    await user.click(save);

    expect(save).toBeDisabled();
    expect(save).toHaveTextContent('Saving…');
  });

  it('shows the server error and lets the user try again', async () => {
    const { user, onSave, save } = setup(makeUser());
    onSave.mockRejectedValue(new Error('This email is already in use'));

    await user.click(save);

    // findBy… waits until the element appears
    expect(await screen.findByRole('alert')).toHaveTextContent('This email is already in use');
    expect(save).toBeEnabled();
  });

  it('calls onCancel', async () => {
    const { user, onCancel } = setup();
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onCancel).toHaveBeenCalledOnce();
  });
});
