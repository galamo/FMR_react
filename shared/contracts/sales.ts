/**
 * Contract for GET /api/sales/* (Lab 6).
 * Shared by the Express server (api/domain/sales.ts) and the React client.
 */
export type Region = 'north' | 'south' | 'east' | 'west';
export const REGIONS: readonly Region[] = ['north', 'south', 'east', 'west'];

export function isRegion(value: unknown): value is Region {
  return typeof value === 'string' && (REGIONS as readonly string[]).includes(value);
}

export interface SalesSummary {
  region: Region;
  revenueCents: number;
  orders: number;
  avgOrderCents: number;
}

export interface TopProduct {
  name: string;
  units: number;
}
