import { Profiler } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AddButton, CartBadge } from './CartParts';
import { CartProvider } from './CartProvider';

/** The badge takes 40 ms. A longer update means that the badge rendered. */
function setup() {
  const onRender = vi.fn();
  render(
    <Profiler id="cart" onRender={onRender}>
      <CartProvider>
        <CartBadge />
        <AddButton />
      </CartProvider>
    </Profiler>,
  );
  onRender.mockClear(); // forget the mount
  return () => onRender.mock.calls.filter((call) => (call[2] as number) >= 39).length;
}

describe('Ex 1 · Context value', () => {
  it('a clock tick does not render the cart readers', () => {
    const badgeRenders = setup();
    fireEvent.click(screen.getByRole('button', { name: /clock tick/i }));
    expect(screen.getByRole('button', { name: 'Clock tick 1' })).toBeInTheDocument();
    expect(badgeRenders()).toBe(0);
  });

  it('adding an item still renders them', () => {
    const badgeRenders = setup();
    fireEvent.click(screen.getByRole('button', { name: 'Add headphones' }));
    fireEvent.click(screen.getByRole('button', { name: 'Add headphones' }));
    expect(screen.getByText('2 in cart')).toBeInTheDocument();
    expect(badgeRenders()).toBe(2);
  });
});
