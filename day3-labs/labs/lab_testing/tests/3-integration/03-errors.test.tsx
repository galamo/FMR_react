/**
 * Integration · Part 3. When things go wrong. A real server rarely fails when you want it to.
 * With MSW you choose the answer: mockApi.use() changes one endpoint for one test.
 */
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { expect, it } from 'vitest';
import { UserManagementPage } from '../../src/app/UserManagementPage';
import { mockApi, setupMockApi } from '../support/mockApi';

setupMockApi();

it('shows an error when loading fails, and "Try again" works', async () => {
  const user = userEvent.setup();
  mockApi.use(
    http.get('/api/users', () => HttpResponse.json({ message: 'Server error' }, { status: 500 }), {
      once: true, // the second request gets the normal answer
    }),
  );
  render(<UserManagementPage />);

  expect(await screen.findByRole('alert')).toHaveTextContent('Could not load the users.');
  await user.click(screen.getByRole('button', { name: 'Try again' }));

  expect(await screen.findByRole('row', { name: /Ada Cohen/ })).toBeInTheDocument();
});

it('keeps the form open when the email is already in use', async () => {
  const user = userEvent.setup();
  render(<UserManagementPage />);

  await user.click(await screen.findByRole('button', { name: 'New user' }));
  const form = screen.getByRole('form', { name: 'New user' });
  await user.type(within(form).getByLabelText('Name'), 'Another Ada');
  await user.type(within(form).getByLabelText('Email'), 'ada@shopops.dev');
  await user.click(within(form).getByRole('checkbox', { name: 'Viewer' }));
  await user.click(within(form).getByRole('button', { name: 'Save user' }));

  expect(await within(form).findByRole('alert')).toHaveTextContent('This email is already in use');
  expect(within(form).getByLabelText('Name')).toHaveValue('Another Ada');
  expect(screen.queryByRole('row', { name: /Another Ada/ })).not.toBeInTheDocument();
});
