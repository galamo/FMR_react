import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { orders } from '@shared/data/orders';
import { filterOrders } from '../../example/orderFilters';
import { OrdersPanel } from './OrdersPanel';
import { emptySelection, selectionReducer } from './selectionReducer';

const here = path.dirname(fileURLToPath(import.meta.url));
const statusSelect = () => screen.getByLabelText('Status');
const rowIds = () =>
  screen
    .queryAllByRole('checkbox', { name: /^Select ORD-/ })
    .map((box) => box.getAttribute('aria-label')!.replace('Select ', ''));
const cancelButton = () => screen.getByRole('button', { name: /Cancel \d+ selected/ });
const waitForPopstate = () => act(() => new Promise<void>((resolve) => setTimeout(resolve, 30)));

beforeEach(() => {
  window.history.replaceState(null, '', '/');
});

describe('Ex 1 · selectionReducer', () => {
  it('toggles, selects all, clears and prunes', () => {
    let s = selectionReducer(emptySelection, { type: 'toggle', id: 'A' });
    s = selectionReducer(s, { type: 'toggle', id: 'B' });
    s = selectionReducer(s, { type: 'toggle', id: 'A' });
    expect([...s]).toEqual(['B']);
    s = selectionReducer(s, { type: 'selectAll', ids: ['B', 'C', 'D'] });
    expect([...s].sort()).toEqual(['B', 'C', 'D']);
    s = selectionReducer(s, { type: 'prune', visibleIds: ['C', 'X'] });
    expect([...s]).toEqual(['C']);
    expect(selectionReducer(s, { type: 'clear' }).size).toBe(0);
  });
});

describe('Ex 1 · filters live in the URL (navigation state)', () => {
  it('reads the filters from the URL on mount (a shared link works)', () => {
    window.history.replaceState(null, '', '/?status=paid&q=ada');
    render(<OrdersPanel orders={orders} onBulkCancel={vi.fn()} />);
    expect(statusSelect()).toHaveValue('paid');
    expect(rowIds()).toEqual(filterOrders(orders, 'paid', 'ada').map((o) => o.id));
  });

  it('writes the status to the URL, and the Back button restores the previous filter', async () => {
    render(<OrdersPanel orders={orders} onBulkCancel={vi.fn()} />);
    fireEvent.change(statusSelect(), { target: { value: 'pending' } });
    expect(window.location.search).toContain('status=pending');
    expect(rowIds()).toEqual(filterOrders(orders, 'pending', '').map((o) => o.id));

    window.history.back();
    await waitForPopstate();
    expect(statusSelect()).toHaveValue('all');
    expect(rowIds()).toHaveLength(orders.length);
  });

  it('writes the search text to the URL', async () => {
    render(<OrdersPanel orders={orders} onBulkCancel={vi.fn()} />);
    await userEvent.type(screen.getByLabelText(/search customer or order id/i), 'grace');
    expect(new URLSearchParams(window.location.search).get('q')).toBe('grace');
    expect(rowIds()).toEqual(filterOrders(orders, 'all', 'grace').map((o) => o.id));
  });
});

describe('Ex 1 · selection has one owner', () => {
  it('drops orders hidden by a new filter from the selection', async () => {
    render(<OrdersPanel orders={orders} onBulkCancel={vi.fn()} />);
    await userEvent.click(screen.getByRole('checkbox', { name: 'Select ORD-2043' })); // pending
    expect(cancelButton()).toHaveTextContent('Cancel 1 selected');

    fireEvent.change(statusSelect(), { target: { value: 'paid' } });
    expect(cancelButton()).toHaveTextContent('Cancel 0 selected');
    expect(cancelButton()).toBeDisabled();

    fireEvent.change(statusSelect(), { target: { value: 'all' } });
    expect(screen.getByRole('checkbox', { name: 'Select ORD-2043' })).not.toBeChecked();
  });

  it('"Select all" selects only the visible orders, and Cancel sends only those', async () => {
    const onBulkCancel = vi.fn();
    window.history.replaceState(null, '', '/?status=paid');
    render(<OrdersPanel orders={orders} onBulkCancel={onBulkCancel} />);
    const paidIds = filterOrders(orders, 'paid', '').map((o) => o.id);

    await userEvent.click(screen.getByRole('checkbox', { name: 'Select all visible orders' }));
    expect(cancelButton()).toHaveTextContent(`Cancel ${paidIds.length} selected`);
    await userEvent.click(cancelButton());
    expect(onBulkCancel).toHaveBeenCalledOnce();
    expect([...(onBulkCancel.mock.calls[0]![0] as string[])].sort()).toEqual([...paidIds].sort());
  });

  it('has no useEffect left in OrdersPanel.tsx', () => {
    const source = readFileSync(path.join(here, 'OrdersPanel.tsx'), 'utf8');
    expect(source).not.toMatch(/useEffect/);
  });
});
