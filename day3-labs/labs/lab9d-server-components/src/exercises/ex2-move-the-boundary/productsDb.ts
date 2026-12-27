/** Given. Stand-in for the products database. Only the server should ever see this file. */
interface ProductRow {
  sku: string;
  name: string;
  priceCents: number;
  stock: number;
  /** What we pay the supplier. A customer must never see it. */
  supplierCostCents: number;
}

const rows: ProductRow[] = [
  { sku: 'SKU-1001', name: 'Studio Headphones', priceCents: 14900, stock: 12, supplierCostCents: 6120 },
  { sku: 'SKU-1005', name: 'Portable SSD 1TB', priceCents: 10900, stock: 8, supplierCostCents: 7340 },
];

export async function findProduct(sku: string): Promise<ProductRow> {
  const row = rows.find((product) => product.sku === sku);
  if (!row) throw new Error(`Unknown product ${sku}`);
  return { ...row };
}

export async function takeFromStock(sku: string, quantity: number): Promise<number> {
  const row = rows.find((product) => product.sku === sku);
  if (!row) throw new Error(`Unknown product ${sku}`);
  row.stock -= quantity;
  return row.stock;
}
