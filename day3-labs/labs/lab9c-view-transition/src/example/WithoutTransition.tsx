import { useState } from 'react';
import { Intro } from '@shared/ui/LabInfo';
import { findProduct, Photo, ProductDetail, ProductGrid } from './Catalog';

export function WithoutTransition() {
  const [sku, setSku] = useState<string | null>(null);

  return (
    <>
      <Intro kind="without" title="A hard cut">
        Open a product and go back. The page jumps. You have to find again what you were looking at.
      </Intro>
      <div className="card stage">
        {sku === null ? (
          <ProductGrid onOpen={setSku} photo={(product) => <Photo product={product} />} />
        ) : (
          <ProductDetail product={findProduct(sku)} photo={<Photo product={findProduct(sku)} large />} onBack={() => setSku(null)} />
        )}
      </div>
    </>
  );
}
