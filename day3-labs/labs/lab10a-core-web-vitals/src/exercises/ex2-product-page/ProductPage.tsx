import { Card } from '@shared/ui/Card';

export interface ProductPageProps {
  /** Arrives late, or never. */
  promo?: string;
}

const RELATED = ['Case', 'Cable', 'Stand'];

// TODO: make this page good for LCP and CLS.
//  1. The main image is the LCP element: tell the browser that it is important.
//  2. Every image needs its size (main: 1200 x 500, related: 120 x 50), so its space is kept.
//  3. The related images are far down: load them only when needed.
//  4. Keep 80px for the promo from the start, also when there is no promo yet.
export function ProductPage({ promo }: ProductPageProps) {
  return (
    <Card title="Headphones">
      {promo && <div data-testid="promo-slot">{promo}</div>}
      <img src="/hero.jpg" alt="Headphones" loading="lazy" style={{ maxWidth: '100%', height: 'auto' }} />
      <p>Wireless, with a long battery life.</p>
      <h3>Related</h3>
      <div className="row">
        {RELATED.map((name) => (
          <img key={name} src="/hero.jpg" alt={name} style={{ maxWidth: 120, height: 'auto' }} />
        ))}
      </div>
    </Card>
  );
}
