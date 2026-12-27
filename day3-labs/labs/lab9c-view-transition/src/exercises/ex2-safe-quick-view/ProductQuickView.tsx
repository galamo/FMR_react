import { useState } from 'react';
import { flushSync } from 'react-dom';
import { Button } from '@shared/ui/Button';
import { Card } from '@shared/ui/Card';
import { catalog, Photo } from '../../example/Catalog';
import './quick-view.css';

const items = catalog.slice(0, 3);

export function ProductQuickView() {
  const [index, setIndex] = useState(0);
  const product = items[index] ?? items[0]!;

  function show(next: number) {
    // TODO: this crashes in a browser without startViewTransition, ignores reduced motion,
    // and fights with React, which wants to control View Transitions itself.
    document.startViewTransition(() => {
      flushSync(() => setIndex(next));
    });
  }

  return (
    <Card title="Quick view">
      <div className="tabs">
        {items.map((item, i) => (
          <Button key={item.sku} aria-current={i === index ? 'page' : undefined} onClick={() => show(i)}>
            {item.name}
          </Button>
        ))}
      </div>
      <div data-testid="quick-view" className="quick-view">
        <Photo product={product} large />
        <h3>{product.name}</h3>
      </div>
    </Card>
  );
}
