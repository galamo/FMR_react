import { addTransitionType, startTransition, useState, ViewTransition } from 'react';
import { findProduct, Photo, ProductDetail, ProductGrid } from './Catalog';
import './transitions.css';

type NavType = 'nav-forward' | 'nav-back';

export function AnimatedCatalog({ fallbackClass }: { fallbackClass?: string }) {
  const [sku, setSku] = useState<string | null>(null);

  function navigate(next: string | null, type: NavType) {
    startTransition(() => {
      addTransitionType(type); // why this update happens
      setSku(next);
    });
  }

  return (
    <div className="card stage">
      {/* A new key = one page exits and another enters. The type picks the direction. */}
      <ViewTransition
        key={sku ?? 'catalog'}
        default="none"
        enter={{ 'nav-forward': 'from-right', 'nav-back': 'from-left', default: 'none' }}
        exit={{ 'nav-forward': 'to-left', 'nav-back': 'to-right', default: 'none' }}
      >
        <div className={fallbackClass}>
          {sku === null ? (
            <ProductGrid
              onOpen={(next) => navigate(next, 'nav-forward')}
              photo={(product) => (
                // Same name on both pages = one shared element that moves and grows.
                <ViewTransition name={`photo-${product.sku}`} share="morph" default="none">
                  <Photo product={product} />
                </ViewTransition>
              )}
            />
          ) : (
            <ProductDetail
              product={findProduct(sku)}
              onBack={() => navigate(null, 'nav-back')}
              photo={
                <ViewTransition name={`photo-${sku}`} share="morph" default="none">
                  <Photo product={findProduct(sku)} large />
                </ViewTransition>
              }
            />
          )}
        </div>
      </ViewTransition>
    </div>
  );
}
