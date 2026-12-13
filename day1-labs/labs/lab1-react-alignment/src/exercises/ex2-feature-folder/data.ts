import type { Currency } from '@shared/types';

export interface InvoiceSummaryRecord {
  id: string;
  number: string;
  customer: string;
  status: 'draft' | 'sent' | 'paid';
  amount: { amountCents: number; currency: Currency };
}

export const invoices: readonly InvoiceSummaryRecord[] = [
  { id: 'inv-71', number: 'INV-0071', customer: 'Ada Lovelace', status: 'paid', amount: { amountCents: 18900, currency: 'USD' } },
  { id: 'inv-72', number: 'INV-0072', customer: 'Grace Hopper', status: 'sent', amount: { amountCents: 52000, currency: 'USD' } },
  { id: 'inv-73', number: 'INV-0073', customer: 'Alan Turing', status: 'draft', amount: { amountCents: 7400, currency: 'USD' } },
  { id: 'inv-74', number: 'INV-0074', customer: 'Barbara Liskov', status: 'sent', amount: { amountCents: 23050, currency: 'USD' } },
];
