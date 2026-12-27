import { ProductQuickView } from './ProductQuickView';

export default function Ex2Demo() {
  return (
    <>
      <ProductQuickView />
      <p className="small muted">
        To feel the crash, run <code>document.startViewTransition = undefined</code> in the console, then click a product.
      </p>
    </>
  );
}
