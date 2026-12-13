/** The same panel, imported statically by the Without page: it is part of the main bundle. */
export function EagerDetailsPanel({ crash }: { crash: boolean }) {
  if (crash) throw new Error('render failed');
  return (
    <section className="card stack" aria-label="Details">
      <h2>Details</h2>
      <p>
        This panel was bundled with the page and evaluated at startup, even if nobody opens it. And nothing catches it if it throws while
        rendering.
      </p>
    </section>
  );
}
