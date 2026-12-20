import type { Money } from '../types';

export const INSURANCE_ENDPOINT = '/api/finance/insurance';
export const INSURANCE_DEFAULT_DELAY_MS = 2500;

/** Lab 9 response. The course API serves a fictional policy, not a customer's account. */
export interface InsuranceDetails {
  policyNumber: string;
  policyholder: string;
  insurer: string;
  coverageType: string;
  monthlyPremium: Money;
  deductible: Money;
  coverageLimit: Money;
  renewalDate: string;
  delayMs: number;
}
