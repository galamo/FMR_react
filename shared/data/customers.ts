import type { Customer } from '../types';

export const customers: readonly Customer[] = [
  { id: 'C-1', name: 'Ada Lovelace', email: 'ada@example.com', tier: 'platinum' },
  { id: 'C-2', name: 'Grace Hopper', email: 'grace@example.com', tier: 'gold' },
  { id: 'C-3', name: 'Alan Turing', email: 'alan@example.com', tier: 'standard' },
];
