import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { typecheckFiles } from '@shared/testing/typecheck';
import { OrderPanel } from './OrderPanel';
import { Usages } from './usages';

const here = path.dirname(fileURLToPath(import.meta.url));

function Collapsible(props: { open?: boolean; defaultOpen?: boolean; onOpenChange?: (open: boolean) => void }) {
  // Cast-free: the test passes exactly one of the two modes.
  const mode =
    props.open !== undefined ? { open: props.open, onOpenChange: props.onOpenChange ?? (() => {}) } : { defaultOpen: props.defaultOpen };
  return (
    <OrderPanel collapsible {...mode}>
      <OrderPanel.Header>Flagged orders</OrderPanel.Header>
      <OrderPanel.Body>ORD-2045: address mismatch</OrderPanel.Body>
    </OrderPanel>
  );
}

const toggle = () => screen.getByRole('button', { name: /flagged orders/i });

describe('Ex 1 · composition and accessibility', () => {
  it('renders a region named by its heading', () => {
    render(<Collapsible defaultOpen />);
    const region = screen.getByRole('region', { name: /flagged orders/i });
    expect(within(region).getByRole('heading', { level: 3, name: /flagged orders/i })).toBeInTheDocument();
  });

  it('the toggle is a button with aria-expanded and aria-controls', async () => {
    render(<Collapsible defaultOpen />);
    expect(toggle()).toHaveAttribute('aria-expanded', 'true');
    const body = document.getElementById(toggle().getAttribute('aria-controls') ?? '');
    expect(body).toHaveTextContent('address mismatch');
    expect(body).toBeVisible();

    await userEvent.click(toggle());
    expect(toggle()).toHaveAttribute('aria-expanded', 'false');
    expect(body).not.toBeVisible();
  });

  it('Enter and Space toggle it from the keyboard', async () => {
    render(<Collapsible defaultOpen />);
    await userEvent.tab();
    expect(toggle()).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(toggle()).toHaveAttribute('aria-expanded', 'false');
    await userEvent.keyboard(' ');
    expect(toggle()).toHaveAttribute('aria-expanded', 'true');
  });

  it('uncontrolled: honors defaultOpen={false}', async () => {
    render(<Collapsible defaultOpen={false} />);
    expect(toggle()).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByText(/address mismatch/)).not.toBeVisible();
    await userEvent.click(toggle());
    expect(screen.getByText(/address mismatch/)).toBeVisible();
  });

  it('controlled: follows `open` and reports clicks through onOpenChange', async () => {
    const onOpenChange = vi.fn();
    const { rerender } = render(<Collapsible open={false} onOpenChange={onOpenChange} />);
    await userEvent.click(toggle());
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(toggle()).toHaveAttribute('aria-expanded', 'false'); // the parent decides

    rerender(<Collapsible open onOpenChange={onOpenChange} />);
    expect(toggle()).toHaveAttribute('aria-expanded', 'true');
  });

  it('the 3 call sites in usages.tsx use the new API', () => {
    render(<Usages />);
    for (const name of [/today's orders/i, /flagged orders/i, /archive/i]) {
      expect(screen.getByRole('region', { name })).toBeInTheDocument();
    }
    expect(screen.getByRole('button', { name: /archive/i })).toHaveAttribute('aria-expanded', 'false');
  });

  it('ex1.type-test.tsx type-checks (the old props no longer compile)', () => {
    expect(typecheckFiles([path.join(here, 'ex1.type-test.tsx')])).toEqual([]);
  });
});
