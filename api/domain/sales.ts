/** Sales numbers for Lab 6. Deterministic per region, so every request returns the same data. */
import { isRegion, REGIONS, type Region, type SalesSummary, type TopProduct } from '../../shared/contracts/sales';
import { HttpError } from '../http';

const seed = (r: Region) => REGIONS.indexOf(r) + 1;

export function parseRegion(value: string | null): Region {
  if (!isRegion(value)) throw new HttpError(400, `region must be one of ${REGIONS.join(', ')}`);
  return value;
}

export function salesSummary(region: Region): SalesSummary {
  const orders = 120 + seed(region) * 37;
  const revenueCents = orders * (4200 + seed(region) * 610);
  return { region, orders, revenueCents, avgOrderCents: Math.round(revenueCents / orders) };
}

const NAMES = ['Studio Headphones', 'USB-C Hub', 'Portable SSD 1TB', 'Mechanical Keyboard', 'Laptop Stand'];

export function topProducts(region: Region): TopProduct[] {
  return NAMES.map((name, i) => ({ name, units: (((i + 3) * seed(region) * 17) % 90) + 10 })).toSorted((a, b) => b.units - a.units);
}
