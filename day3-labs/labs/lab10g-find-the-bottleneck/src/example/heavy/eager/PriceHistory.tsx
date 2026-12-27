import { PRICES } from './prices';

export function PriceHistory() {
  const prices = PRICES.split(' ').map(Number);
  const points = prices.filter((_, i) => i % 200 === 0).map((price, i) => `${i * 3},${150 - price / 20}`);
  return (
    <svg viewBox="0 0 600 150" role="img" aria-label="Price history">
      <polyline points={points.join(' ')} fill="none" stroke="var(--primary)" strokeWidth={2} />
    </svg>
  );
}
