import type { Currency, Money, Order, OrderLine, OrderStatus } from '@shared/types';

/**
 * Data from the network is `unknown` until proven otherwise.
 *
 *   ❌ const orders = (await res.json()) as Order[];   // a promise to the compiler, not a check
 *   ✅ const orders = parseOrders(await res.json());    // a runtime check that narrows the type
 *
 * Type guards (`x is T`) are functions TypeScript trusts to narrow a value.
 * Each one checks the shape at runtime, so the trust is earned.
 */

export class ParseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ParseError';
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

const CURRENCIES: readonly Currency[] = ['USD', 'EUR', 'ILS'];
const STATUSES: readonly OrderStatus[] = ['pending', 'paid', 'shipped', 'cancelled'];

function isCurrency(value: unknown): value is Currency {
  return CURRENCIES.some((c) => c === value);
}

function isOrderStatus(value: unknown): value is OrderStatus {
  return STATUSES.some((s) => s === value);
}

function isMoney(value: unknown): value is Money {
  return isRecord(value) && Number.isInteger(value.amountCents) && isCurrency(value.currency);
}

function isOrderLine(value: unknown): value is OrderLine {
  return (
    isRecord(value) &&
    typeof value.sku === 'string' &&
    typeof value.name === 'string' &&
    typeof value.quantity === 'number' &&
    isMoney(value.unitPrice)
  );
}

export function isOrder(value: unknown): value is Order {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.customer === 'string' &&
    isOrderStatus(value.status) &&
    typeof value.createdAt === 'string' &&
    Array.isArray(value.lines) &&
    value.lines.every(isOrderLine) &&
    isMoney(value.total)
  );
}

/** Throws a ParseError that says which item is wrong, instead of failing later in the UI. */
export function parseOrders(json: unknown): Order[] {
  if (!Array.isArray(json)) {
    throw new ParseError('Expected an array of orders');
  }
  const bad = json.findIndex((item) => !isOrder(item));
  if (bad !== -1) {
    throw new ParseError(`Item ${bad} is not a valid order: ${JSON.stringify(json[bad])}`);
  }
  return json.filter(isOrder); // already validated; filter narrows unknown[] → Order[] with no `as`
}
