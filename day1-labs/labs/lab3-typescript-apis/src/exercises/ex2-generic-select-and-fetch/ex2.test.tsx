import { act, render, renderHook, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it, vi } from 'vitest';
import { products } from '@shared/data/products';
import { configureApi } from '@shared/api';
import { typecheckFiles } from '@shared/testing/typecheck';
import { isProductList } from './guards';
import { Select } from './Select';
import { useFetchJson } from './useFetchJson';

describe('Ex 2 · compile-time contract', () => {
  it('ex2.type-test.tsx type-checks', () => {
    const file = path.join(path.dirname(fileURLToPath(import.meta.url)), 'ex2.type-test.tsx');
    expect(typecheckFiles([file])).toEqual([]);
  });
});

describe('Ex 2 · Select<T>', () => {
  it('calls onChange with the selected item object', async () => {
    const onChange = vi.fn();
    render(
      <Select label="Product" items={products} value={null} getKey={(p) => p.sku} getLabel={(p) => p.name} onChange={onChange} />,
    );
    await userEvent.selectOptions(screen.getByLabelText('Product'), 'SKU-1005');
    expect(onChange).toHaveBeenCalledWith(products.find((p) => p.sku === 'SKU-1005'));
  });
});

describe('Ex 2 · useFetchJson<T>', () => {
  it('returns success with data that passed the guard', async () => {
    configureApi({ latency: 10 });
    const { result } = renderHook(() => useFetchJson('/api/products', isProductList));
    expect(result.current.status).toBe('loading');
    await act(() => new Promise((r) => setTimeout(r, 30)));
    expect(result.current).toMatchObject({ status: 'success' });
  });

  it('returns an error when the JSON fails the guard', async () => {
    configureApi({ latency: 10 });
    const { result } = renderHook(() => useFetchJson('/api/broken', isProductList));
    await act(() => new Promise((r) => setTimeout(r, 30)));
    expect(result.current.status).toBe('error');
  });

  it('returns an error (an Error instance) when the request fails', async () => {
    configureApi({ latency: 10 });
    const { result } = renderHook(() => useFetchJson('/api/does-not-exist', isProductList));
    await act(() => new Promise((r) => setTimeout(r, 30)));
    expect(result.current.status).toBe('error');
    if (result.current.status === 'error') expect(result.current.error).toBeInstanceOf(Error);
  });

  it('ignores the response for an old url after the url changes', async () => {
    configureApi({ latency: ({ params }) => (params.url === '/api/broken' ? 50 : 10) });
    const { result, rerender } = renderHook(({ url }) => useFetchJson(url, isProductList), {
      initialProps: { url: '/api/broken' },
    });
    rerender({ url: '/api/products' });
    await act(() => new Promise((r) => setTimeout(r, 80)));
    expect(result.current).toMatchObject({
      status: 'success',
      data: expect.arrayContaining([expect.objectContaining({ sku: 'SKU-1001' })]),
    });
  });
});
