import { fireEvent, screen, waitFor } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it, vi } from 'vitest';
import { configureApi, failNext } from '@shared/api';
import { orders } from '@shared/data/orders';
import { renderWithQuery } from '@shared/testing/renderWithQuery';
import { OrderCountsWidget } from './OrderCountsWidget';
import { orderQueries } from './orderQueries';
import { OrderStatusWidget } from './OrderStatusWidget';

const here = path.dirname(fileURLToPath(import.meta.url));
const initial = (status: string) => orders.filter((o) => o.status === status).length;
const count = (status: string) => screen.getByTestId(`count-${status}`);

function renderBoth() {
  // Reads answer in 20 ms; the PATCH takes 400 ms, so "optimistic" is visible before it resolves.
  configureApi({ latency: ({ endpoint }) => (endpoint.startsWith('PATCH') ? 400 : 20) });
  return renderWithQuery(
    <>
      <OrderStatusWidget tenantId="acme" />
      <OrderCountsWidget tenantId="acme" />
    </>,
  );
}

async function loaded() {
  await screen.findByLabelText('Status for ORD-2041');
  await waitFor(() => expect(count('paid')).toHaveTextContent(String(initial('paid'))));
}

describe('Ex 1 · one query, one cache entry', () => {
  it('uses a tenant-first key', () => {
    expect(orderQueries.list('acme').queryKey).toEqual(['tenant', 'acme', 'orders']);
  });

  it('keeps no copy of server data in OrderStatusWidget.tsx (no useState, no useEffect)', () => {
    const source = readFileSync(path.join(here, 'OrderStatusWidget.tsx'), 'utf8');
    expect(source).not.toMatch(/useState|useEffect/);
  });
});

describe('Ex 1 · optimistic mutation', () => {
  it('updates the counts in the OTHER widget right away, before the server answers', async () => {
    renderBoth();
    await loaded();
    fireEvent.change(screen.getByLabelText('Status for ORD-2041'), { target: { value: 'shipped' } }); // paid → shipped

    await waitFor(
      () => {
        expect(count('paid')).toHaveTextContent(String(initial('paid') - 1));
        expect(count('shipped')).toHaveTextContent(String(initial('shipped') + 1));
      },
      { timeout: 250 },
    );
  });

  it('rolls BOTH widgets back and shows an error when the save fails', async () => {
    renderBoth();
    await loaded();
    failNext('PATCH /orders/:id');
    fireEvent.change(screen.getByLabelText('Status for ORD-2041'), { target: { value: 'shipped' } });

    expect(await screen.findByRole('alert', {}, { timeout: 2000 })).toHaveTextContent(/could not update ORD-2041/i);
    await waitFor(() => {
      expect(screen.getByLabelText('Status for ORD-2041')).toHaveValue('paid');
      expect(count('paid')).toHaveTextContent(String(initial('paid')));
      expect(count('shipped')).toHaveTextContent(String(initial('shipped')));
    });
  });

  it('after a successful save, refetches the list exactly once (both widgets share it)', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    renderBoth();
    await loaded();
    fireEvent.change(screen.getByLabelText('Status for ORD-2041'), { target: { value: 'shipped' } });

    const listGets = () => fetchSpy.mock.calls.filter(([url, init]) => String(url).endsWith('/api/t/acme/orders') && (init?.method ?? 'GET') === 'GET');
    await waitFor(() => expect(listGets()).toHaveLength(2), { timeout: 2000 }); // initial load + one refetch
    await new Promise((resolve) => setTimeout(resolve, 100));
    expect(listGets()).toHaveLength(2);
    expect(count('shipped')).toHaveTextContent(String(initial('shipped') + 1)); // server truth agrees
  });
});
