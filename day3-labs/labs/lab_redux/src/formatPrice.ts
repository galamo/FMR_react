import { formatMoney, money } from '@shared/money';

export const formatCents = (cents: number) => formatMoney(money(cents));
export const formatPrice = (dollars: number) => formatCents(Math.round(dollars * 100));
