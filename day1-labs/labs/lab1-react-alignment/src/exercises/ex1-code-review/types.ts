import type { Currency } from '@shared/types';

export interface InvoiceLine {
  id: string;
  description: string;
  quantity: number;
  unitPriceCents: number;
}

export interface Invoice {
  id: string;
  number: string;
  issuedAt: string; // ISO date, comes from the server
  customerId: string;
  currency: Currency;
  taxRate: number; // 0.17 = 17%
  lines: InvoiceLine[];
}
