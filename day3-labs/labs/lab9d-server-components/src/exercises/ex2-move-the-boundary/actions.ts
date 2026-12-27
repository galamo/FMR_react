import { takeFromStock } from './productsDb';

export type ReserveResult = { ok: true; left: number } | { ok: false; error: string };

// TODO 3: make this a Server Function, and check the input. A browser can send any quantity.
export async function reserve(sku: string, quantity: number): Promise<ReserveResult> {
  return { ok: true, left: await takeFromStock(sku, quantity) };
}
