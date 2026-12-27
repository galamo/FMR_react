import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ProductPage } from './ProductPage';

describe('Ex 2 · Product page', () => {
  it('LCP: the main image has high priority and is not lazy', () => {
    render(<ProductPage />);
    const main = screen.getByRole('img', { name: 'Headphones' });
    expect(main).toHaveAttribute('fetchpriority', 'high');
    expect(main).not.toHaveAttribute('loading', 'lazy');
  });

  it('CLS: every image has a width and a height', () => {
    render(<ProductPage />);
    expect(screen.getByRole('img', { name: 'Headphones' })).toHaveAttribute('width', '1200');
    for (const image of screen.getAllByRole('img')) {
      expect(image).toHaveAttribute('width');
      expect(image).toHaveAttribute('height');
    }
  });

  it('the related images load only when needed', () => {
    render(<ProductPage />);
    for (const name of ['Case', 'Cable', 'Stand']) {
      expect(screen.getByRole('img', { name })).toHaveAttribute('loading', 'lazy');
    }
  });

  it('CLS: the promo has its space before it arrives', () => {
    const { rerender } = render(<ProductPage />);
    expect(screen.getByTestId('promo-slot')).toHaveStyle({ minHeight: '80px' });
    rerender(<ProductPage promo="Today: 20% off" />);
    expect(screen.getByTestId('promo-slot')).toHaveTextContent('Today: 20% off');
  });
});
