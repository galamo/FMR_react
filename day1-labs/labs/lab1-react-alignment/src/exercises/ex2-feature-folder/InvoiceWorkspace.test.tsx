import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { invoices } from './data';
import { InvoiceWorkspace } from './InvoiceWorkspace';

describe('Ex 2 · feature folder: behaviour', () => {
  it('the list and the summary follow the currency picker (one owner)', async () => {
    const user = userEvent.setup();
    render(<InvoiceWorkspace invoices={invoices} />);

    await user.selectOptions(screen.getByLabelText('Currency'), 'EUR');

    for (const amount of screen.getAllByTestId('invoice-amount')) {
      expect(amount).toHaveTextContent('€');
    }
    expect(screen.getByTestId('outstanding')).toHaveTextContent('€');
  });

  it('each row can be expanded on its own', async () => {
    const user = userEvent.setup();
    render(<InvoiceWorkspace invoices={invoices} />);

    const rows = screen.getAllByRole('listitem');
    await user.click(within(rows[1]!).getByRole('button', { name: 'Details' }));

    expect(within(rows[1]!).getByText('Status: sent')).toBeInTheDocument();
    expect(within(rows[0]!).queryByText(/Status:/)).not.toBeInTheDocument();
  });

  it('shows an empty message without breaking the Hook rules', () => {
    render(<InvoiceWorkspace invoices={[]} />);
    expect(screen.getByText('No invoices yet.')).toBeInTheDocument();
  });
});
