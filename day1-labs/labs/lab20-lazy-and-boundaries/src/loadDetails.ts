import { getJson } from '@shared/api';
import type { DetailsText } from '@shared/contracts/syllabus';

/** GET /api/details (700 ms). Never rejects: the text explains the failure instead. */
export function loadDetails(): Promise<string> {
  return (getJson('/api/details') as Promise<DetailsText>).then(
    (d) => d.text,
    () => '(the lab API is not running: npm run api)',
  );
}
