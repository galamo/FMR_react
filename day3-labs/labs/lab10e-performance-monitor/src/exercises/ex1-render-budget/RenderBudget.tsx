import type { ReactNode } from 'react';

export interface BudgetReport {
  id: string;
  /** The slow update that used up the budget. */
  duration: number;
  /** How many slow updates there were until now. */
  slowUpdates: number;
}

export interface RenderBudgetProps {
  id: string;
  children: ReactNode;
  /** Default 16. A render is slow when it takes longer than this. */
  threshold?: number;
  /** Default 3. Report on slow update number 3, and then never again. */
  allowed?: number;
  onOverBudget: (report: BudgetReport) => void;
}

// TODO: one slow render is not a problem. Many are.
//  1. Measure the children with <Profiler>.
//  2. Ignore the mount: the first render is always more expensive.
//  3. Count the slow updates, without causing a render. (Which Hook keeps a value without rendering?)
//  4. Call onOverBudget once, when the count reaches `allowed`.
export function RenderBudget({ children }: RenderBudgetProps) {
  return children;
}
