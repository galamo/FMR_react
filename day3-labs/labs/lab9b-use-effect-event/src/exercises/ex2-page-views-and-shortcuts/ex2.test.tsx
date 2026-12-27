import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ProductPage } from './ProductPage';
import { useShortcut } from './useShortcut';

describe('Ex 2 · useShortcut', () => {
  function Counter({ onPress }: { onPress: () => void }) {
    useShortcut('a', onPress);
    return null;
  }

  it('keeps one listener, and calls the latest callback', () => {
    const add = vi.spyOn(window, 'addEventListener');
    const first = vi.fn();
    const latest = vi.fn();
    const { rerender } = render(<Counter onPress={first} />);
    rerender(<Counter onPress={() => latest('old')} />);
    rerender(<Counter onPress={() => latest('new')} />);

    expect(add.mock.calls.filter(([type]) => type === 'keydown')).toHaveLength(1);
    fireEvent.keyDown(window, { key: 'a' });
    expect(first).not.toHaveBeenCalled();
    expect(latest).toHaveBeenCalledExactlyOnceWith('new');
  });
});

describe('Ex 2 · page views', () => {
  it('logs one view per product, with the cart count at that moment', () => {
    const logView = vi.fn();
    const { rerender } = render(<ProductPage sku="SKU-1001" logView={logView} />);
    expect(logView).toHaveBeenCalledExactlyOnceWith({ sku: 'SKU-1001', cartCount: 0 });

    fireEvent.click(screen.getByRole('button'));
    fireEvent.keyDown(window, { key: 'a' });
    expect(screen.getByTestId('cart')).toHaveTextContent('2');
    expect(logView).toHaveBeenCalledOnce();

    rerender(<ProductPage sku="SKU-1005" logView={logView} />);
    expect(logView).toHaveBeenCalledTimes(2);
    expect(logView).toHaveBeenLastCalledWith({ sku: 'SKU-1005', cartCount: 2 });
  });
});
