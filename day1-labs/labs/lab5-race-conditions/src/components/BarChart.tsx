interface BarChartProps {
  rows: readonly { label: string; value: number }[];
  format: (value: number) => string;
}

/** Horizontal bar chart in plain HTML/CSS: no chart library needed for the lab. */
export function BarChart({ rows, format }: BarChartProps) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  if (rows.length === 0) return <p className="muted small">No data.</p>;
  return (
    <ul className="list-plain" style={{ gap: '0.55rem' }}>
      {rows.map((r) => (
        <li key={r.label} style={{ display: 'grid', gridTemplateColumns: '6.5rem 1fr auto', gap: '0.5rem', alignItems: 'center' }}>
          <span className="small">{r.label}</span>
          <span style={{ background: 'var(--code-bg)', borderRadius: 4, height: 18, overflow: 'hidden' }}>
            <span
              style={{
                display: 'block',
                height: '100%',
                width: `${(r.value / max) * 100}%`,
                background: 'var(--primary)',
                borderRadius: 4,
                transition: 'width 0.4s',
              }}
            />
          </span>
          <span className="small" style={{ fontVariantNumeric: 'tabular-nums' }}>
            {format(r.value)}
          </span>
        </li>
      ))}
    </ul>
  );
}
