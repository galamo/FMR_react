import type { Currency, Money } from './types';

/** Fixed demo rates relative to USD. */
const RATES: Record<Currency, number> = { USD: 1, EUR: 0.92, ILS: 3.7 };

export const CURRENCIES: readonly Currency[] = ['USD', 'EUR', 'ILS'];

export function money(amountCents: number, currency: Currency = 'USD'): Money {
  return { amountCents, currency };
}

export function formatMoney(value: Money): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: value.currency }).format(
    value.amountCents / 100,
  );
}

export function convertMoney(value: Money, to: Currency): Money {
  if (value.currency === to) return value;
  const usd = value.amountCents / RATES[value.currency];
  return { amountCents: Math.round(usd * RATES[to]), currency: to };
}

export function addMoney(a: Money, b: Money): Money {
  if (a.currency !== b.currency) {
    throw new Error(`Cannot add ${a.currency} to ${b.currency}`);
  }
  return { amountCents: a.amountCents + b.amountCents, currency: a.currency };
}

export function multiplyMoney(value: Money, factor: number): Money {
  return { amountCents: Math.round(value.amountCents * factor), currency: value.currency };
}

export function sumMoney(values: readonly Money[], currency: Currency = 'USD'): Money {
  return values.reduce((total, v) => addMoney(total, convertMoney(v, currency)), money(0, currency));
}
