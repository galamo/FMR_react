import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { customers } from '@shared/data/customers';
import { CustomerEditor } from './CustomerEditor';

describe('Ex 2 · remounting form', () => {
  it('keeps what you type when the "Unsaved changes" banner appears', async () => {
    const user = userEvent.setup();
    render(<CustomerEditor customers={customers} onSave={() => {}} />);

    const name = screen.getByLabelText('Name');
    await user.type(name, ' Jr.');

    expect(screen.getByRole('status')).toHaveTextContent('Unsaved changes');
    expect(screen.getByLabelText('Name')).toHaveValue('Ada Lovelace Jr.');
    // Same DOM node: the input was never unmounted.
    expect(screen.getByLabelText('Name')).toBe(name);
  });

  it('switching customer starts a fresh form for that customer', async () => {
    const user = userEvent.setup();
    render(<CustomerEditor customers={customers} onSave={() => {}} />);

    await user.selectOptions(screen.getByLabelText('Customer'), 'C-2');

    expect(screen.getByLabelText('Name')).toHaveValue('Grace Hopper');
    expect(screen.getByLabelText('Email')).toHaveValue('grace@example.com');
  });

  it('switching customer discards unsaved edits and the banner', async () => {
    const user = userEvent.setup();
    render(<CustomerEditor customers={customers} onSave={() => {}} />);

    await user.type(screen.getByLabelText('Email'), '.uk');
    await user.selectOptions(screen.getByLabelText('Customer'), 'C-3');

    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toHaveValue('alan@example.com');
  });

  it('saves the edited customer', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    render(<CustomerEditor customers={customers} onSave={onSave} />);

    await user.type(screen.getByLabelText('Name'), ' (VIP)');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ id: 'C-1', name: 'Ada Lovelace (VIP)' }));
  });
});
