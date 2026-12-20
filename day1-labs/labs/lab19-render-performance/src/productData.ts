const CATEGORIES = [
  { id: 'books', label: 'Books', color: '#2563eb' },
  { id: 'games', label: 'Games', color: '#db2777' },
  { id: 'home', label: 'Home', color: '#059669' },
  { id: 'outdoors', label: 'Outdoors', color: '#d97706' },
] as const;

type Category = typeof CATEGORIES[number]['id'];
type Product = { category: Category; price: number };

// Each price entry represents one product. Boundary prices show which range owns $10 and $20.
const PRODUCTS: readonly Product[] = [
  ...[4, 10, 16, 24].map((price) => ({ category: 'books' as const, price })),
  ...[8, 14, 20, 30].map((price) => ({ category: 'games' as const, price })),
  ...[5, 11, 19, 23].map((price) => ({ category: 'home' as const, price })),
  ...[7, 12, 25, 29].map((price) => ({ category: 'outdoors' as const, price })),
];

export type CategoryFilter = { id: string; label: string; categories: readonly Category[] };
export type PriceRange = { id: string; label: string; min: number; max: number; includeMax: boolean };
export type PieSlice = { id: Category; label: string; color: string; value: number };

export const ALL_CATEGORIES: CategoryFilter = {
  id: 'all', label: 'All categories', categories: CATEGORIES.map(({ id }) => id),
};
export const CATEGORY_FILTERS: readonly CategoryFilter[] = [
  ALL_CATEGORIES,
  { id: 'books-games', label: 'Books + Games', categories: ['books', 'games'] },
  { id: 'home-outdoors', label: 'Home + Outdoors', categories: ['home', 'outdoors'] },
  ...CATEGORIES.map(({ id, label }) => ({ id, label, categories: [id] })),
];

export const ALL_PRICES: PriceRange = { id: 'all', label: 'All prices', min: 1, max: 30, includeMax: true };
export const PRICE_RANGES: readonly PriceRange[] = [
  ALL_PRICES,
  { id: '1-10', label: '$1–$10', min: 1, max: 10, includeMax: false },
  { id: '10-20', label: '$10–$20', min: 10, max: 20, includeMax: false },
  { id: '20-30', label: '$20–$30', min: 20, max: 30, includeMax: true },
];

function aggregateByCategory(valueOf: (product: Product) => number): PieSlice[] {
  const totals: Record<Category, number> = { books: 0, games: 0, home: 0, outdoors: 0 };
  for (const product of PRODUCTS) totals[product.category] += valueOf(product);
  return CATEGORIES.map(({ id, label, color }) => ({ id, label, color, value: totals[id] }));
}

export function sumPricesByCategory(filter: CategoryFilter): PieSlice[] {
  return aggregateByCategory(({ category, price }) => filter.categories.includes(category) ? price : 0);
}

export function countProductsByCategory(range: PriceRange): PieSlice[] {
  return aggregateByCategory(({ price }) => {
    const belowMax = range.includeMax ? price <= range.max : price < range.max;
    return price >= range.min && belowMax ? 1 : 0;
  });
}
