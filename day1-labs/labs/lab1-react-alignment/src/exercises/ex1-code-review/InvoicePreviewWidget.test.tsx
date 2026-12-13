import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { api } from '@shared/api';
import { deepFreeze } from '@shared/deepFreeze';
import { createSampleInvoice, sampleCustomer } from './fixtures';
import { InvoicePreviewWidget } from './InvoicePreviewWidget';

// Props are frozen: any mutation throws a TypeError.
const invoice = deepFreeze(createSampleInvoice());
const customer = deepFreeze({ ...sampleCustomer });
const noop = () => {};

describe('Ex 1 · code review: InvoicePreviewWidget', () => {
  it('does not mutate its props', () => {
    expect(() => render(<InvoicePreviewWidget invoice={invoice} customer={customer} onSend={noop} />)).not.toThrow();
  });

  it('is pure: the same props render the same markup', () => {
    const first = renderToStaticMarkup(<InvoicePreviewWidget invoice={invoice} customer={customer} onSend={noop} />);
    const second = renderToStaticMarkup(<InvoicePreviewWidget invoice={invoice} customer={customer} onSend={noop} />);
    expect(second).toBe(first);
  });

  it('shows the correct total on the very first render (no Effect-synced state)', () => {
    // renderToStaticMarkup never runs Effects, so only render-time values appear.
    const html = renderToStaticMarkup(<InvoicePreviewWidget invoice={invoice} customer={customer} onSend={noop} />);
    expect(html).toContain('$157.95');
  });

  it('lists the biggest lines first without changing the caller’s array', () => {
    const fresh = createSampleInvoice();
    render(<InvoicePreviewWidget invoice={fresh} customer={customer} onSend={noop} />);
    const rows = screen.getAllByRole('row').slice(1); // skip the header row
    expect(rows.map((r) => r.firstChild?.textContent)).toEqual(['Studio Headphones', 'USB-C Cable 2m', 'Setup fee']);
    expect(fresh.lines.map((l) => l.id)).toEqual(['l1', 'l2', 'l3']);
  });

  it('uses the customer it is given instead of fetching it again', () => {
    const spy = vi.spyOn(api, 'getCustomer');
    render(<InvoicePreviewWidget invoice={invoice} customer={customer} onSend={noop} />);
    expect(screen.getByText(customer.name)).toBeInTheDocument();
    expect(spy).not.toHaveBeenCalled();
  });

  it('has a labelled notes field and a real, keyboard-accessible Send button', async () => {
    const user = userEvent.setup();
    const onSend = vi.fn();
    render(<InvoicePreviewWidget invoice={invoice} customer={customer} onSend={onSend} />);

    await user.type(screen.getByLabelText(/notes/i), 'Thanks!');
    screen.getByRole('button', { name: /send invoice/i }).focus();
    await user.keyboard('{Enter}');

    expect(onSend).toHaveBeenCalledWith('inv-77', 'Thanks!');
  });
});
