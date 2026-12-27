export type VitalName = 'LCP' | 'INP' | 'CLS';
export type Rating = 'good' | 'needs-improvement' | 'poor';

export interface InpParts {
  inputDelay: number;
  processingDuration: number;
  presentationDelay: number;
}

// TODO 1: fill in the limits. [good up to, poor above]. LCP and INP are in milliseconds.
export const LIMITS: Record<VitalName, readonly [good: number, poor: number]> = {
  LCP: [0, 0],
  INP: [0, 0],
  CLS: [0, 0],
};

// TODO 2: a value equal to the first limit is still good. A value equal to the second is not yet poor.
export function rate(_name: VitalName, _value: number): Rating {
  return 'good';
}

// TODO 3: return the name of the part that took the most time.
export function slowestPart(_parts: InpParts): keyof InpParts {
  return 'inputDelay';
}
