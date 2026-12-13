/** Data for the endpoints added for Labs 12, 14, 15, 18 and 20. */
import type { DemoPost, DemoUser, Note, NoteQuery, VitalsUser } from '../../shared/contracts/syllabus';
import { NOTE_QUERIES } from '../../shared/contracts/syllabus';
import { HttpError } from '../http';

// ---- Lab 12 -----------------------------------------------------------------------------
export const demoUsers: readonly DemoUser[] = [
  { id: 1, name: 'Ada Lovelace' },
  { id: 2, name: 'Grace Hopper' },
  { id: 3, name: 'Katherine Johnson' },
  { id: 4, name: 'Barbara Liskov' },
  { id: 5, name: 'Margaret Hamilton' },
];

export const demoPosts: readonly DemoPost[] = [
  { id: 1, title: 'Effects sync with the outside' },
  { id: 2, title: 'Cleanup aborts the request' },
  { id: 3, title: 'Layout runs before paint' },
  { id: 4, title: 'Refs do not render' },
  { id: 5, title: 'Refetch bumps state' },
];

// ---- Lab 14 -----------------------------------------------------------------------------
const NOTES: readonly Note[] = [
  { id: '1', title: 'Alpha' },
  { id: '2', title: 'Beta' },
  { id: '3', title: 'Gamma' },
];

export function parseNoteQuery(value: string | null): NoteQuery {
  const found = NOTE_QUERIES.find((q) => q === value);
  if (!found) throw new HttpError(400, `query must be one of ${NOTE_QUERIES.join(', ')}`);
  return found;
}

export function notesFor(query: NoteQuery): Note[] {
  if (query === 'broken') throw new HttpError(500, 'failed to load');
  if (query === 'empty') return [];
  return [...NOTES];
}

// ---- Lab 18 -----------------------------------------------------------------------------
const SENTENCE =
  'This profile paragraph is intentionally long, so that the Users page paints a lot of text late and gives Largest Contentful Paint something heavy to measure. ';
const FIRST = ['Ada', 'Grace', 'Katherine', 'Barbara', 'Margaret', 'Hedy', 'Radia', 'Frances', 'Joan', 'Shafi'];
const LAST = ['Lovelace', 'Hopper', 'Johnson', 'Liskov', 'Hamilton', 'Lamarr', 'Perlman', 'Allen', 'Clarke', 'Goldwasser'];

export const vitalsUsers: readonly VitalsUser[] = Array.from({ length: 30 }, (_, i) => ({
  id: i + 1,
  name: `${FIRST[i % FIRST.length]} ${LAST[(i * 3) % LAST.length]}`,
  bio: SENTENCE.repeat(3),
}));
