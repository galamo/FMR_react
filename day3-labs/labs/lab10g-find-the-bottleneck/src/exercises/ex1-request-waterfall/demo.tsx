import { useState } from 'react';
import { Button } from '@shared/ui/Button';
import { Card } from '@shared/ui/Card';
import { loadOrderPage, type OrderPageApi } from './loadOrderPage';

interface Bar {
  name: string;
  start: number;
  end: number;
}

const STEP = 400;

/** A fake API that writes down when each request started and ended. */
function recordingApi(bars: Bar[]): OrderPageApi {
  const zero = performance.now();
  const request = async <T,>(name: string, answer: T): Promise<T> => {
    const start = performance.now() - zero;
    await new Promise((resolve) => setTimeout(resolve, STEP));
    bars.push({ name, start, end: performance.now() - zero });
    return answer;
  };
  return {
    getOrder: (id) => request('order', { id, customerId: 'C-1' }),
    getCustomer: () => request('customer', { name: 'Ada Lovelace' }),
    getNotes: () => request('notes', ['Call before delivery']),
    getProducts: () => request('products', ['Headphones']),
  };
}

export default function Ex1Demo() {
  const [bars, setBars] = useState<readonly Bar[]>([]);
  const total = Math.max(0, ...bars.map((bar) => bar.end));
  return (
    <Card title="Order page">
      <Button
        onClick={async () => {
          const recorded: Bar[] = [];
          await loadOrderPage('ORD-2043', recordingApi(recorded));
          setBars(recorded);
        }}
      >
        Load the page
      </Button>
      {bars.length > 0 && (
        <>
          <p>Ready after {Math.round(total)} ms</p>
          <svg viewBox="0 0 700 140" role="img" aria-label="Network waterfall">
            {bars.map((bar, i) => (
              <g key={bar.name}>
                <text x={0} y={i * 32 + 20} fontSize={16} fill="var(--text)">{bar.name}</text>
                <rect x={100 + (bar.start / 1700) * 590} y={i * 32 + 4} height={22} width={((bar.end - bar.start) / 1700) * 590} fill="var(--primary)" rx={4} />
              </g>
            ))}
          </svg>
        </>
      )}
    </Card>
  );
}
