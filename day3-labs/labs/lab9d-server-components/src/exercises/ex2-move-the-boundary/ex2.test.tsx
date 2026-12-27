import { act, fireEvent, render, screen } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { ReactElement } from 'react';
import { describe, expect, it } from 'vitest';
import { reserve } from './actions';
import { ProductPage } from './ProductPage';

const here = path.dirname(fileURLToPath(import.meta.url));
const read = (file: string) => readFileSync(path.join(here, file), 'utf8');
const directive = (file: string) => /^\s*(?:(?:\/\/.*|\/\*[\s\S]*?\*\/)\s*)*['"](use \w+)['"]/.exec(read(file))?.[1];

describe('Ex 2 · Move the client boundary', () => {
  it('each file runs in the right place', () => {
    expect(directive('ProductPage.tsx')).toBeUndefined();
    expect(directive('ReserveForm.tsx')).toBe('use client');
    expect(directive('actions.ts')).toBe('use server');
    expect(read('ProductPage.tsx')).not.toMatch(/useEffect|useState/);
    expect(read('ReserveForm.tsx')).not.toMatch(/productsDb/);
  });

  it('ProductPage is async: when it resolves, the product is already there', async () => {
    // A Server Component is a function, so a test can await it and render the result.
    const page = (ProductPage as (props: { sku: string }) => unknown)({ sku: 'SKU-1001' });
    expect(page).toBeInstanceOf(Promise);
    render((await page) as ReactElement);
    expect(screen.getByRole('heading', { name: 'Studio Headphones' })).toBeVisible();
    expect(screen.getByText('$149.00')).toBeVisible();
    expect(screen.getByText('12 in stock')).toBeVisible();

    fireEvent.change(screen.getByLabelText('Quantity'), { target: { value: '3' } });
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Reserve' })); });
    expect(screen.getByRole('status')).toHaveTextContent('Reserved. 9 left');
  });

  it.each([0, -5, 1.5, Number.NaN, 9999, '2' as unknown as number])('reserve refuses a quantity of %s', async (quantity) => {
    expect(await reserve('SKU-1005', quantity)).toEqual({ ok: false, error: expect.any(String) });
  });
});
