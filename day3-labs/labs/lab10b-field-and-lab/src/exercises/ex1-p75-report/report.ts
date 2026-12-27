import type { Device, Visit } from '../../example/visits';

export interface DeviceReport {
  device: Device;
  visits: number;
  LCP: number;
  INP: number;
  CLS: number;
  /** true when the p75 of all three metrics is good */
  passes: boolean;
}

// TODO 1: sort the values and return the smallest one that covers 75% of them.
// Example: for [1, 2, 3, 4] the answer is 3. Do not change the array you receive.
export function p75(_values: readonly number[]): number {
  return 0;
}

// TODO 2: one report for each device that has visits, phone first.
// Good means: LCP up to 2500, INP up to 200, CLS up to 0.1.
export function reportByDevice(_visits: readonly Visit[]): DeviceReport[] {
  return [];
}
