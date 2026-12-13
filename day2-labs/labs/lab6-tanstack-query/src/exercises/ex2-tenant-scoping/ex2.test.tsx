import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { configureApi, getApiStats } from '@shared/api';
import { renderWithQuery } from '@shared/testing/renderWithQuery';
import { tenantOrderQueries } from './queries';
import { TenantOrders } from './TenantOrders';

const tenantSelect = () => screen.getByLabelText('Tenant');

describe('Ex 2 · tenant-scoped keys', () => {
  it('puts the tenant first in the key and sets staleTime + gcTime', () => {
    const options = tenantOrderQueries.list('globex');
    expect(options.queryKey.slice(0, 3)).toEqual(['tenant', 'globex', 'orders']);
    expect(typeof options.staleTime).toBe('number');
    expect(typeof options.gcTime).toBe('number');
  });

  it('never shows an Acme order under the Globex heading', async () => {
    configureApi({ latency: 50 });
    renderWithQuery(<TenantOrders />);
    expect(await screen.findByText(/ORD-2041/)).toBeInTheDocument();

    fireEvent.change(tenantSelect(), { target: { value: 'globex' } });
    expect(screen.getByRole('heading', { name: 'Globex orders' })).toBeInTheDocument();
    expect(screen.queryByText(/ORD-20/)).not.toBeInTheDocument(); // not even for one frame

    expect(await screen.findByText(/GLX-3001/)).toBeInTheDocument();
    expect(screen.queryByText(/ORD-20/)).not.toBeInTheDocument();
  });

  it('cancels the old tenant’s request when you switch while it is loading', async () => {
    configureApi({ latency: ({ params }) => (params.tenantId === 'acme' ? 500 : 20) });
    renderWithQuery(<TenantOrders />);
    await act(() => new Promise((resolve) => setTimeout(resolve, 30))); // acme request in flight
    fireEvent.change(tenantSelect(), { target: { value: 'globex' } });

    expect(await screen.findByText(/GLX-3001/)).toBeInTheDocument();
    await waitFor(() => expect(getApiStats().aborted).toBeGreaterThanOrEqual(1));
  });

  it('removes every cached query of the tenant on sign-out', async () => {
    configureApi({ latency: 10 });
    const { client } = renderWithQuery(<TenantOrders />);
    expect(await screen.findByText(/ORD-2041/)).toBeInTheDocument();
    expect(client.getQueryCache().findAll({ queryKey: ['tenant', 'acme'] }).length).toBeGreaterThan(0);

    await userEvent.click(screen.getByRole('button', { name: 'Sign out' }));
    expect(client.getQueryCache().findAll({ queryKey: ['tenant', 'acme'] })).toHaveLength(0);
  });
});
