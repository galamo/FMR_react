import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { products } from '@shared/data/products';
import { RestockList } from './RestockList';

// Sorted by name, USB-C Cable is near the end; sorted by stock it moves elsewhere.
const sample = products.filter((p) => ['SKU-1001', 'SKU-1003', 'SKU-1005', 'SKU-1008'].includes(p.sku));

describe('Ex 1 · reordered list', () => {
  it('the typed quantity follows its product after sorting', async () => {
    const user = userEvent.setup();
    render(<RestockList products={sample} />);

    await user.type(screen.getByLabelText('Restock quantity for USB-C Cable 2m'), '12');
    await user.click(screen.getByRole('button', { name: /sort by stock/i }));

    expect(screen.getByLabelText('Restock quantity for USB-C Cable 2m')).toHaveValue(12);
    expect(screen.getByLabelText('Restock quantity for Wireless Mouse')).toHaveValue(null);
  });

  it('really reorders the rows', async () => {
    const user = userEvent.setup();
    render(<RestockList products={sample} />);
    const firstName = () => screen.getAllByRole('listitem')[0]?.querySelector('strong')?.textContent;

    expect(firstName()).toBe('Portable SSD 1TB');
    await user.click(screen.getByRole('button', { name: /sort by stock/i }));
    expect(firstName()).toBe('Wireless Mouse');
  });

  it('keeps several typed values on the right rows across two sorts', async () => {
    const user = userEvent.setup();
    render(<RestockList products={sample} />);

    await user.type(screen.getByLabelText('Restock quantity for Wireless Mouse'), '30');
    await user.type(screen.getByLabelText('Restock quantity for Portable SSD 1TB'), '5');
    await user.click(screen.getByRole('button', { name: /sort by stock/i }));
    await user.click(screen.getByRole('button', { name: /sort by name/i }));
    await user.click(screen.getByRole('button', { name: /sort by stock/i }));

    expect(screen.getByLabelText('Restock quantity for Wireless Mouse')).toHaveValue(30);
    expect(screen.getByLabelText('Restock quantity for Portable SSD 1TB')).toHaveValue(5);
  });
});
