import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { FlowPage } from './FlowPage';
import { OrdersExample } from './OrdersExample';
import { WithContext } from './example/WithContext';

describe.each(['props', 'context'] as const)('Orders Desk with %s', (variant) => {
  it('lets the deep button update the separate results branch and toggle back', () => {
    render(<OrdersExample variant={variant} />, { reactStrictMode: true });

    const filter = screen.getByRole('button', { name: 'Only open orders' });
    expect(filter).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('status')).toHaveTextContent('Showing 3 of 3 orders');
    expect(screen.getByText('AC-102')).toBeVisible();

    fireEvent.click(filter);
    expect(filter).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('status')).toHaveTextContent('Showing 2 of 3 orders');
    expect(screen.queryByText('AC-102')).not.toBeInTheDocument();

    fireEvent.click(filter);
    expect(filter).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('status')).toHaveTextContent('Showing 3 of 3 orders');
    expect(screen.getByText('AC-102')).toBeVisible();
  });

  it('updates both branches when the tenant prop changes without resetting the filter', () => {
    render(<OrdersExample variant={variant} />, { reactStrictMode: true });

    const filter = screen.getByRole('button', { name: 'Only open orders' });
    fireEvent.click(filter);
    fireEvent.change(screen.getByRole('combobox', { name: 'Workspace tenant' }), { target: { value: 'globex' } });

    expect(filter).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('Filtering orders for Globex.')).toBeVisible();
    expect(screen.getByRole('region', { name: 'Orders · Globex' })).toBeVisible();
    expect(screen.getByRole('status')).toHaveTextContent('Showing 1 of 2 orders');
    expect(screen.getByText('GL-201')).toBeVisible();
    expect(screen.queryByText('GL-202')).not.toBeInTheDocument();
    expect(screen.queryByText('AC-101')).not.toBeInTheDocument();
  });
});

it('keeps state scoped to each provider instance', () => {
  render(
    <>
      <section aria-label="Acme workspace"><WithContext tenant="acme" /></section>
      <section aria-label="Globex workspace"><WithContext tenant="globex" /></section>
    </>,
  );
  const acme = within(screen.getByRole('region', { name: 'Acme workspace' }));
  const globex = within(screen.getByRole('region', { name: 'Globex workspace' }));

  fireEvent.click(acme.getByRole('button', { name: 'Only open orders' }));

  expect(acme.getByRole('status')).toHaveTextContent('Showing 2 of 3 orders');
  expect(globex.getByRole('button', { name: 'Only open orders' })).toHaveAttribute('aria-pressed', 'false');
  expect(globex.getByRole('status')).toHaveTextContent('Showing 2 of 2 orders');
});

it('steps through the three prop hops, the wrapper, and the context update in the Flow player', () => {
  render(<FlowPage />);
  const next = screen.getByRole('button', { name: /next/i });
  const caption = screen.getByText(/^WithoutContext owns/, { selector: 'p' });

  for (const step of [
    /^Child: OrdersWorkspace/,
    /^Grandchild: OrdersSidebar/,
    /^Great-grandchild: StatusToggle/,
    /^WithContext passes tenant/,
    /^StatusToggle and OrderResults read/,
    /setOnlyOpen\(previous => !previous\)/,
    /^React renders the consumers/,
    /^Switch to Globex/,
  ]) {
    fireEvent.click(next);
    expect(caption).toHaveTextContent(step);
  }
});
