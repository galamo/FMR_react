/** Its own module: App loads it ONLY through lazy(() => import('./DetailsPanel')). */
export default function DetailsPanel({ crash }: { crash: boolean }) {
  if (crash) throw new Error('render failed');
  return (
    <section className="card stack" aria-label="Details">
      <h2>Details</h2>
      <p>
        This panel lives in a separate chunk. The browser downloads it the first time you open details, and React shows the Suspense fallback
        until the code arrives. Your neighbors on the page keep working the whole time.
      </p>
    </section>
  );
}
