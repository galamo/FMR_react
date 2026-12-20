import { useMemo, useState } from 'react';
import { ProductPieChart } from './ProductPieChart';
import {
  ALL_CATEGORIES, ALL_PRICES, CATEGORY_FILTERS, PRICE_RANGES,
  countProductsByCategory, sumPricesByCategory,
  type CategoryFilter, type PieSlice, type PriceRange,
} from './productData';
import styles from './productCharts.module.css';

type Filters = {
  category: CategoryFilter;
  range: PriceRange;
  onCategoryChange: (category: CategoryFilter) => void;
  onRangeChange: (range: PriceRange) => void;
};

const formatPrice = new Intl.NumberFormat('en-US', {
  style: 'currency', currency: 'USD', maximumFractionDigits: 0,
}).format;
const formatCount = new Intl.NumberFormat('en-US').format;

function ChartPair({
  category, range, onCategoryChange, onRangeChange, priceTotals, productCounts,
}: Filters & { priceTotals: readonly PieSlice[]; productCounts: readonly PieSlice[] }) {
  return (
    <div className={styles.chartGrid}>
      <ProductPieChart title="Sum of product prices by category" slices={priceTotals} formatValue={formatPrice}>
        <label className="field">
          Product categories
          <select value={category.id} onChange={(event) => {
            const next = CATEGORY_FILTERS.find(({ id }) => id === event.currentTarget.value);
            if (next) onCategoryChange(next);
          }}>
            {CATEGORY_FILTERS.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
          </select>
        </label>
      </ProductPieChart>
      <ProductPieChart title="Product count by category" slices={productCounts} formatValue={formatCount}>
        <label className="field">
          Price range
          <select value={range.id} onChange={(event) => {
            const next = PRICE_RANGES.find(({ id }) => id === event.currentTarget.value);
            if (next) onRangeChange(next);
          }}>
            {PRICE_RANGES.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
          </select>
        </label>
      </ProductPieChart>
    </div>
  );
}

function PlainCharts(filters: Filters) {
  console.count('Lab 19 · without useMemo · price totals');
  const priceTotals = sumPricesByCategory(filters.category);
  console.count('Lab 19 · without useMemo · product counts');
  const productCounts = countProductsByCategory(filters.range);

  return <ChartPair {...filters} priceTotals={priceTotals} productCounts={productCounts} />;
}

function MemoizedCharts(filters: Filters) {
  const { category, range } = filters;
  const priceTotals = useMemo(() => {
    console.count('Lab 19 · with useMemo · price totals');
    return sumPricesByCategory(category);
  }, [category]);
  const productCounts = useMemo(() => {
    console.count('Lab 19 · with useMemo · product counts');
    return countProductsByCategory(range);
  }, [range]);

  return <ChartPair {...filters} priceTotals={priceTotals} productCounts={productCounts} />;
}

export function ProductAggregations({ memoized }: { memoized: boolean }) {
  const [category, setCategory] = useState(ALL_CATEGORIES);
  const [range, setRange] = useState(ALL_PRICES);
  const Charts = memoized ? MemoizedCharts : PlainCharts;

  return (
    <section className="card stack" aria-label="Product chart aggregation">
      <h2>Product dashboards {memoized ? 'with useMemo' : 'without useMemo'}</h2>
      <p>Two independent summaries of the same local product catalog. The left dropdown filters which categories to sum;
        the right dropdown filters which prices to count.</p>
      <Charts category={category} range={range} onCategoryChange={setCategory} onRangeChange={setRange} />
      <p className="demo-note">
        Open the browser console and change one dropdown at a time. {memoized
          ? 'Only the calculation that depends on that dropdown runs again. Both charts can still render.'
          : 'Both calculations run again, even though only one chart’s data changed.'}
        {' '}Development Strict Mode may log a calculation twice.
      </p>
      <p className="small">Price bands don’t overlap: $10 starts the middle band, and $20 starts the highest band.</p>
    </section>
  );
}
