import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { products } from '@shared/data/products';
import { ProductPage } from './ProductPage';

const sample = products.slice(0, 3); // includes one out-of-stock product

describe('Ex 0 · diagnostic: ProductPage', () => {
  it('shows the cart count from its single owner after several clicks', async () => {
    const user = userEvent.setup();
    render(<ProductPage products={sample} />);

    const add = screen.getByRole('button', { name: 'Add Studio Headphones to cart' });
    await user.click(add);
    await user.click(add);
    await user.click(screen.getByRole('button', { name: 'Add USB-C Cable 2m to cart' }));

    expect(screen.getByRole('status', { name: 'Cart' })).toHaveTextContent('3 items');
  });

  it('adds the selected quantity, not just 1', async () => {
    const user = userEvent.setup();
    render(<ProductPage products={sample} />);

    const [, , cableQuantity] = screen.getAllByRole('spinbutton');
    await user.clear(cableQuantity!);
    await user.type(cableQuantity!, '4');
    await user.click(screen.getByRole('button', { name: 'Add USB-C Cable 2m to cart' }));

    expect(screen.getByRole('status', { name: 'Cart' })).toHaveTextContent('4 items');
  });

  it('disables out-of-stock products', () => {
    render(<ProductPage products={sample} />);
    expect(screen.getByRole('button', { name: /bluetooth speaker is out of stock/i })).toBeDisabled();
  });
});
