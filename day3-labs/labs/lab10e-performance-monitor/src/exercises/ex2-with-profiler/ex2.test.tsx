import { createRef, useState, type Ref } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { withProfiler } from './withProfiler';

function Price({ amount, ref }: { amount: number; ref?: Ref<HTMLButtonElement> }) {
  const [clicks, setClicks] = useState(0);
  return (
    <button type="button" ref={ref} onClick={() => setClicks(clicks + 1)}>
      ${amount}, {clicks} clicks
    </button>
  );
}

describe('Ex 2 · withProfiler', () => {
  it('passes the props on', () => {
    const Measured = withProfiler(Price, vi.fn());
    render(<Measured amount={40} />);
    expect(screen.getByRole('button')).toHaveTextContent('$40, 0 clicks');
  });

  it('reports with the name of the component as the id', () => {
    const onRender = vi.fn();
    const Measured = withProfiler(Price, onRender);
    render(<Measured amount={40} />);
    fireEvent.click(screen.getByRole('button'));
    expect(onRender.mock.calls.map(([id, phase]) => [id, phase])).toEqual([
      ['Price', 'mount'],
      ['Price', 'update'],
    ]);
  });

  it('has a clear name in React DevTools', () => {
    expect(withProfiler(Price, vi.fn()).displayName).toBe('withProfiler(Price)');
  });

  it('uses displayName when there is one', () => {
    const Named = Object.assign((props: { amount: number }) => <Price {...props} />, { displayName: 'FancyPrice' });
    expect(withProfiler(Named, vi.fn()).displayName).toBe('withProfiler(FancyPrice)');
  });

  it('a ref reaches the inner component (in React 19 it is a normal prop)', () => {
    const Measured = withProfiler(Price, vi.fn());
    const ref = createRef<HTMLButtonElement>();
    render(<Measured amount={40} ref={ref} />);
    expect(ref.current).toBe(screen.getByRole('button'));
  });
});
