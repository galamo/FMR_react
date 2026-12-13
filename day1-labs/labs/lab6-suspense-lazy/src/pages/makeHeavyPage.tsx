import { moduleLog } from '../moduleLog';

/**
 * Builds a "heavy" sub-page. Call it at the TOP LEVEL of a module: the work below runs
 * when the module is evaluated, which is exactly the moment we want to observe.
 *
 *   eager/ReportsPage.tsx → evaluated together with the page that imports it statically
 *   lazy/ReportsPage.tsx  → evaluated only when someone opens /reports
 */
export function makeHeavyPage(name: string, mode: 'eager' | 'lazy', accent: string) {
  const startedAt = performance.now();
  // Simulate a heavy dependency (a chart library, a PDF renderer…): build 20,000 rows.
  const rows = Array.from({ length: 20_000 }, (_, i) => ({
    id: i + 1,
    sku: `SKU-${(1000 + (i % 900)).toString()}`,
    value: ((i * 7919 + name.length * 104_729) % 100_000) / 100,
  }));
  const top = rows.toSorted((a, b) => b.value - a.value).slice(0, 8);
  const evaluatedAt = Math.round(performance.now());
  const cost = Math.round(performance.now() - startedAt);
  moduleLog.add('eval', `${mode}/${name}Page module evaluated (${cost} ms of work)`);

  function HeavyPage() {
    return (
      <section className="card stack" style={{ borderTop: `4px solid ${accent}` }} aria-label={`${name} page`}>
        <h2>{name}</h2>
        <p className="small muted">
          Module <code>{`${mode}/${name}Page.tsx`}</code> was evaluated at <strong>{evaluatedAt} ms</strong> after page load and holds{' '}
          {rows.length.toLocaleString()} rows.
        </p>
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>SKU</th>
              <th className="num">Value</th>
            </tr>
          </thead>
          <tbody>
            {top.map((r) => (
              <tr key={r.id}>
                <td>{r.id}</td>
                <td>{r.sku}</td>
                <td className="num">${r.value.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    );
  }
  HeavyPage.displayName = `${name}Page`;
  return HeavyPage;
}
