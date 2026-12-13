import { getJson } from '@shared/api';
import type { VitalsUser } from '@shared/contracts/syllabus';

export const PRODUCT_NAMES: readonly string[] = Array.from({ length: 20 }, (_, i) => `Product ${String(i + 1).padStart(2, '0')}`);

/** GET /api/vitals/users: the lab API waits 2200 ms, then sends 30 heavy rows. */
export function fetchVitalsUsers(signal?: AbortSignal): Promise<VitalsUser[]> {
  return getJson('/api/vitals/users', { signal }) as Promise<VitalsUser[]>;
}
