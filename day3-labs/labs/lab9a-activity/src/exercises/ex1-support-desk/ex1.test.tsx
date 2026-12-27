import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { openStockFeeds } from './stockFeed';
import { SupportDesk } from './SupportDesk';

const open = (name: string) => fireEvent.click(screen.getByRole('button', { name }));

describe('Ex 1 · Support desk', () => {
  it('keeps a half-written reply (DOM state) when the agent checks another panel', () => {
    render(<SupportDesk />);
    fireEvent.change(screen.getByLabelText('Reply to customer'), { target: { value: 'Hi Alan, your or' } });
    open('Stock');
    expect(screen.getByLabelText('Reply to customer')).not.toBeVisible();
    open('Reply');
    expect(screen.getByLabelText('Reply to customer')).toHaveValue('Hi Alan, your or');
  });

  it('keeps the refund percent (React state)', () => {
    render(<SupportDesk />);
    open('Refund');
    fireEvent.change(screen.getByLabelText('Refund percent'), { target: { value: '25' } });
    open('Reply');
    open('Refund');
    expect(screen.getByLabelText('Refund percent')).toHaveValue(25);
  });

  it('has a stock feed open only while the Stock panel is visible', () => {
    const before = openStockFeeds();
    const { unmount } = render(<SupportDesk />);
    expect(openStockFeeds() - before).toBe(0);
    open('Stock');
    expect(openStockFeeds() - before).toBe(1);
    open('Reply');
    expect(openStockFeeds() - before).toBe(0);
    open('Stock');
    unmount();
    expect(openStockFeeds() - before).toBe(0);
  });
});
