import { products } from '@shared/data/products';
import { RenderTimeline } from '../../example/RenderTimeline';
import { RestockList } from './RestockList';

export default function Ex1Demo() {
  return (
    <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: 'minmax(0, 2fr) minmax(280px, 1fr)', alignItems: 'start' }}>
      <div className="stack">
        <div className="callout callout-info">
          Type <code>12</code> next to <strong>USB-C Cable 2m</strong>, then sort by stock. Where did the 12 go? Look for
          <code> mount</code>/<code>unmount</code> in the timeline: are any rows recreated?
        </div>
        <RestockList products={products.slice(0, 8)} />
      </div>
      <RenderTimeline />
    </div>
  );
}
