import { act, fireEvent, render, screen } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it, vi } from 'vitest';
import { configureApi } from '@shared/api';
import { OrderDashboard } from './OrderDashboard';

const source = readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'OrderDashboard.tsx'), 'utf8');
const code = source.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, ''); // ignore comments

describe('Ex 2 · OrderDashboard structure', () => {
  it('has no useEffect left in the component file', () => {
    expect(code).not.toMatch(/\buseEffect\b/);
  });

  it('uses the three extracted hooks', () => {
    expect(code).toMatch(/from '\.\/hooks\/useLatestRequest'/);
    expect(code).toMatch(/from '\.\/hooks\/useEventListener'/);
    expect(code).toMatch(/from '\.\/hooks\/useInterval'/);
  });
});

describe('Ex 2 · OrderDashboard behaviour is unchanged', () => {
  it('loads orders, filters by status and derives the revenue', async () => {
    vi.useFakeTimers();
    configureApi({ latency: 100 });
    render(<OrderDashboard />);
    await act(() => vi.advanceTimersByTimeAsync(150));

    expect(screen.getByTestId('count')).toHaveTextContent('10');
    fireEvent.change(screen.getByLabelText('Status'), { target: { value: 'pending' } });
    expect(screen.getByTestId('count')).toHaveTextContent('3');
    // ORD-2043 $148 + ORD-2047 $99 + ORD-2050 $228 = $475
    expect(screen.getByTestId('revenue')).toHaveTextContent('$475.00');
  });

  it('counts seconds and reacts to resize', async () => {
    vi.useFakeTimers();
    configureApi({ latency: 100 });
    render(<OrderDashboard />);
    await act(() => vi.advanceTimersByTimeAsync(3000));
    expect(screen.getByText(/updated 3s ago/)).toBeInTheDocument();

    act(() => {
      window.innerWidth = 500;
      window.dispatchEvent(new Event('resize'));
    });
    expect(screen.getByText(/compact layout/)).toBeInTheDocument();
    act(() => {
      window.innerWidth = 1024;
      window.dispatchEvent(new Event('resize'));
    });
  });
});
