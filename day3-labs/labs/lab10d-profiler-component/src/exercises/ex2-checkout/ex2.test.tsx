import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Checkout } from './Checkout';

const calls = (onRender: ReturnType<typeof vi.fn>) => onRender.mock.calls.map(([id, phase]) => `${id}: ${phase}`);

describe('Ex 2 · Checkout', () => {
  it('measures the two parts separately', () => {
    const onRender = vi.fn();
    render(<Checkout onRender={onRender} />);
    expect(calls(onRender)).toEqual(expect.arrayContaining(['OrderSummary: mount', 'PaymentForm: mount']));
  });

  it('typing a name reports only the payment form', () => {
    const onRender = vi.fn();
    render(<Checkout onRender={onRender} />);
    onRender.mockClear();
    fireEvent.change(screen.getByLabelText('Name on card'), { target: { value: 'D' } });
    expect(calls(onRender)).toEqual(['PaymentForm: update']);
  });

  it('there is no nested-update, and the total is right', () => {
    const onRender = vi.fn();
    render(<Checkout onRender={onRender} />);
    fireEvent.click(screen.getByRole('button', { name: 'One more' }));
    expect(screen.getByText('Total: $80')).toBeInTheDocument();
    expect(calls(onRender)).toContain('OrderSummary: update');
    expect(calls(onRender)).not.toContain('OrderSummary: nested-update');
  });
});
