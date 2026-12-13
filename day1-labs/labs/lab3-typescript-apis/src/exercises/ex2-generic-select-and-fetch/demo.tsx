import { useState } from 'react';
import { formatMoney } from '@shared/money';
import type { Product } from '@shared/types';
import { AsyncView } from '../../example/AsyncView';
import { isProductList } from './guards';
import { Select } from './Select';
import { useFetchJson } from './useFetchJson';

type Url = '/api/products' | '/api/broken';

export default function Ex2Demo() {
  const [url, setUrl] = useState<Url>('/api/products');
  const state = useFetchJson(url, isProductList);
  const [selected, setSelected] = useState<Product | null>(null);

  return (
    <div className="grid-2">
      <div className="card stack">
        <h2>Generic Select + validated fetch</h2>
        <label className="row small">
          <input type="checkbox" checked={url === '/api/broken'} onChange={(e) => setUrl(e.target.checked ? '/api/broken' : '/api/products')} />
          Use <code>/api/broken</code> (wrong JSON shape)
        </label>
        <AsyncView state={state}>
          {(products) => (
            <Select
              label="Product"
              items={products}
              value={selected}
              getKey={(p) => p.sku}
              getLabel={(p) => p.name}
              onChange={setSelected}
            />
          )}
        </AsyncView>
      </div>
      <div className="card">
        <h2>Selected</h2>
        {selected ? (
          <p>
            {selected.name}: {formatMoney(selected.price)} · {selected.stock} in stock
          </p>
        ) : (
          <p className="muted">Nothing selected.</p>
        )}
      </div>
    </div>
  );
}
