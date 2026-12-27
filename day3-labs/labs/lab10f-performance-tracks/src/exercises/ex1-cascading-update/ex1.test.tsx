import { Profiler } from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { CartTotal, type CartItem } from './CartTotal';

const headphones: CartItem = { sku: 'headphones', price: 80, quantity: 1 };
const cable: CartItem = { sku: 'cable', price: 12, quantity: 2 };

function setup(items: readonly CartItem[]) {
  const onRender = vi.fn();
  const ui = (list: readonly CartItem[]) => (
    <Profiler id="cart" onRender={onRender}>
      <CartTotal items={list} />
    </Profiler>
  );
  const { rerender } = render(ui(items));
  return { phases: () => onRender.mock.calls.map((call) => call[1]), update: (list: readonly CartItem[]) => rerender(ui(list)) };
}

describe('Ex 1 · Cascading update', () => {
  it('shows the right numbers', () => {
    const { update } = setup([headphones]);
    expect(screen.getByText('Items: $80. Shipping: $15. To pay: $95')).toBeInTheDocument();
    update([headphones, cable]);
    expect(screen.getByText('Items: $104. Shipping: $0. To pay: $104')).toBeInTheDocument();
  });

  it('renders once for each change, without nested updates', () => {
    const { phases, update } = setup([headphones]);
    update([headphones, cable]);
    expect(phases()).toEqual(['mount', 'update']);
  });
});
