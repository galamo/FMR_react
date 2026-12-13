import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it, vi } from 'vitest';
import { typecheckFiles } from '@shared/testing/typecheck';
import { Alert } from './Alert';

describe('Ex 1 · Alert union: compile-time contract', () => {
  it('Alert.type-test.tsx type-checks (invalid combinations are compile errors)', () => {
    const file = path.join(path.dirname(fileURLToPath(import.meta.url)), 'Alert.type-test.tsx');
    expect(typecheckFiles([file])).toEqual([]);
  });
});

describe('Ex 1 · Alert union: runtime behaviour is unchanged', () => {
  it('error alerts are announced and can retry', async () => {
    const onRetry = vi.fn();
    render(<Alert type="error" title="Payment failed" onRetry={onRetry} />);
    expect(screen.getByRole('alert')).toHaveTextContent('Payment failed');
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it('success alerts auto-close', () => {
    vi.useFakeTimers();
    render(<Alert type="success" title="Saved" autoClose={2000} />);
    expect(screen.getByRole('status')).toHaveTextContent('Saved');
    act(() => vi.advanceTimersByTime(2000));
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('warning alerts show their action', async () => {
    const onAction = vi.fn();
    render(<Alert type="warning" title="Low stock" actionLabel="Reorder" onAction={onAction} />);
    await userEvent.click(screen.getByRole('button', { name: 'Reorder' }));
    expect(onAction).toHaveBeenCalledOnce();
  });
});
