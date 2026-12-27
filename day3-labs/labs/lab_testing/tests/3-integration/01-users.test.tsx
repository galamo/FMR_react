/**
 * Integration · Part 1. We render the WHOLE page: form + hook + table + fetch together.
 * Only the network is fake: MSW catches each request and answers like the server.
 *
 * A unit test can pass while the parts do not fit together. These tests find that.
 */
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { UserManagementPage } from '../../src/app/UserManagementPage';
import { setupMockApi } from '../support/mockApi';

setupMockApi();

async function openPage() {
  render(<UserManagementPage />);
  await screen.findByRole('table', { name: 'Users' }); // wait until the data is loaded
  return userEvent.setup();
}

describe('Users', () => {
  it('shows "loading" and then the users from the API', async () => {
    render(<UserManagementPage />);
    expect(screen.getByText('Loading users…')).toBeInTheDocument();
    expect(await screen.findByRole('row', { name: /Ada Cohen/ })).toBeInTheDocument();
  });

  it('creates a user: form, request, and a new row in the table', async () => {
    const user = await openPage();

    await user.click(screen.getByRole('button', { name: 'New user' }));
    const form = screen.getByRole('form', { name: 'New user' });
    await user.type(within(form).getByLabelText('Name'), 'Dan Mor');
    await user.type(within(form).getByLabelText('Email'), 'dan@shopops.dev');
    await user.click(within(form).getByRole('checkbox', { name: 'Editor' }));
    await user.click(within(form).getByRole('button', { name: 'Save user' }));

    const row = await screen.findByRole('row', { name: /Dan Mor/ });
    expect(row).toHaveTextContent('Editor');
    expect(screen.getByRole('status')).toHaveTextContent('Dan Mor was added');
    expect(form).not.toBeInTheDocument();
  });

  it('edits a user', async () => {
    const user = await openPage();

    await user.click(screen.getByRole('button', { name: 'Edit Ben Levi' }));
    const name = screen.getByLabelText('Name');
    await user.clear(name);
    await user.type(name, 'Benny Levi');
    await user.click(screen.getByRole('button', { name: 'Save user' }));

    expect(await screen.findByRole('row', { name: /Benny Levi/ })).toBeInTheDocument();
    expect(screen.queryByRole('row', { name: /Ben Levi/ })).not.toBeInTheDocument();
  });

  it('removes a user after the question', async () => {
    const user = await openPage();

    await user.click(screen.getByRole('button', { name: 'Remove Chen Katz' }));
    await user.click(screen.getByRole('button', { name: 'Yes, remove' }));

    expect(await screen.findByText('Chen Katz was removed')).toBeInTheDocument();
    expect(screen.queryByRole('row', { name: /Chen Katz/ })).not.toBeInTheDocument();
  });

  it.each(['New user', 'Edit Ben Levi', 'Remove Ben Levi'])('"%s" can be cancelled', async (button) => {
    const user = await openPage();
    await user.click(screen.getByRole('button', { name: button }));
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('button', { name: 'Cancel' })).not.toBeInTheDocument();
    expect(screen.getByRole('row', { name: /Ben Levi/ })).toBeInTheDocument();
  });
});
