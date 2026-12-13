/** 5,000 generated catalog items for the search demos (shared by Lab 7 and Lab 8). */
export interface CatalogItem {
  id: number;
  name: string;
  category: string;
  priceCents: number;
}

const ADJ = ['Studio', 'Portable', 'Wireless', 'Compact', 'Pro', 'Ultra', 'Smart', 'Classic', 'Rugged', 'Slim'];
const NOUN = ['Headphones', 'Speaker', 'Cable', 'Keyboard', 'Mouse', 'Hub', 'Charger', 'Monitor', 'Stand', 'Dock'];
const CAT = ['audio', 'cables', 'storage', 'accessories'];

export const catalog: readonly CatalogItem[] = Array.from({ length: 5000 }, (_, i) => ({
  id: i + 1,
  name: `${ADJ[i % ADJ.length]} ${NOUN[Math.floor(i / ADJ.length) % NOUN.length]} ${100 + (i % 900)}`,
  category: CAT[i % CAT.length]!,
  priceCents: 999 + ((i * 7919) % 40000),
}));

export function searchCatalog(query: string): CatalogItem[] {
  const q = query.trim().toLowerCase();
  return q ? catalog.filter((item) => item.name.toLowerCase().includes(q)) : [...catalog];
}
