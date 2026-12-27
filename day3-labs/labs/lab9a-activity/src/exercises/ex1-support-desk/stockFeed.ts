/** Given. A price and stock feed that must be closed when nobody is looking at it. */
let open = 0;

export function subscribeToStock(onChange: (stock: number) => void): () => void {
  open += 1;
  let stock = 40;
  const timer = setInterval(() => onChange(--stock), 1000);
  return () => {
    clearInterval(timer);
    open -= 1;
  };
}

export function openStockFeeds(): number {
  return open;
}
