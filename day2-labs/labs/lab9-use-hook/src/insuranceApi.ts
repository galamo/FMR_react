import axios from 'axios';
import { INSURANCE_ENDPOINT, type InsuranceDetails } from '@shared/contracts/insurance';

/** Call from the app entry point or an event handler, never from render. */
export function startInsuranceRequest(delayMs?: number, simulateError = false): Promise<InsuranceDetails> {
  const headers: Record<string, string> = {};
  if (delayMs !== undefined) headers['x-sim-latency'] = String(delayMs);
  if (simulateError) headers['x-sim-fail'] = '1';

  const request = axios.get<InsuranceDetails>(INSURANCE_ENDPOINT, { headers }).then(({ data }) => data);

  // A preload may reject before the reader mounts. Observe it now but return the
  // original Promise so use() still sees the rejection and reaches the Error Boundary.
  void request.catch(() => undefined);
  return request;
}
