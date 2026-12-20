import type { ReactNode } from 'react';
import type { PieSlice } from './productData';
import styles from './productCharts.module.css';

type Props = {
  title: string;
  slices: readonly PieSlice[];
  formatValue: (value: number) => string;
  children: ReactNode;
};

function pieGradient(slices: readonly PieSlice[], total: number) {
  if (total === 0) return undefined;
  let sum = 0;
  const stops = slices.filter(({ value }) => value > 0).map(({ color, value }) => {
    const start = (sum / total) * 100;
    sum += value;
    const end = (sum / total) * 100;
    return `${color} ${start}% ${end}%`;
  });
  return `conic-gradient(${stops.join(', ')})`;
}

export function ProductPieChart({ title, slices, formatValue, children }: Props) {
  const total = slices.reduce((sum, { value }) => sum + value, 0);

  return (
    <figure className={`card stack ${styles.chart}`}>
      <figcaption className={styles.title}>{title}</figcaption>
      {children}
      <div className={styles.pie} style={{ backgroundImage: pieGradient(slices, total) }} aria-hidden="true" />
      {total === 0 && <p className="small">No matching products.</p>}
      <p className={styles.total}><strong>Total: {formatValue(total)}</strong></p>
      <ul className={`list-plain small ${styles.legend}`} aria-label={title}>
        {slices.map(({ id, label, color, value }) => (
          <li key={id} className={styles.legendItem}>
            <span className={styles.swatch} style={{ backgroundColor: color }} aria-hidden="true" />
            <span>{label}</span>
            <span className={styles.value}>{formatValue(value)}</span>
          </li>
        ))}
      </ul>
    </figure>
  );
}
