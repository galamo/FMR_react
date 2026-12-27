/**
 * Part 6 · A dangerous action. The important test is that nothing happens without a "yes".
 */
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { RemoveUserDialog } from '../../src/app/components/RemoveUserDialog';
import { makeUser } from '../support/testData';

function setup() {
  const onConfirm = vi.fn().mockResolvedValue(undefined);
  const onCancel = vi.fn();
  render(<RemoveUserDialog user={makeUser()} onConfirm={onConfirm} onCancel={onCancel} />);
  return { user: userEvent.setup(), onConfirm, onCancel };
}

describe('RemoveUserDialog', () => {
  it('asks about the right user', () => {
    setup();
    expect(screen.getByRole('alertdialog', { name: 'Remove Ada Cohen?' })).toBeInTheDocument();
  });

  it('removes only after "Yes, remove"', async () => {
    const { user, onConfirm } = setup();
    expect(onConfirm).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: 'Yes, remove' }));
    expect(onConfirm).toHaveBeenCalledOnce();
  });

  it('does not remove after "Cancel"', async () => {
    const { user, onConfirm, onCancel } = setup();
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onCancel).toHaveBeenCalledOnce();
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('shows why the server said no', async () => {
    const { user, onConfirm } = setup();
    onConfirm.mockRejectedValue(new Error('At least one user must be an Admin'));
    await user.click(screen.getByRole('button', { name: 'Yes, remove' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('At least one user must be an Admin');
  });
});
