export type NoteRow = { id: string; title: string; minutes: number };

export const NOTES: readonly NoteRow[] = [
  { id: 'n1', title: 'Standup notes', minutes: 10 },
  { id: 'n2', title: 'Design review', minutes: 20 },
  { id: 'n3', title: 'Bug triage', minutes: 15 },
  { id: 'n4', title: 'Planning', minutes: 40 },
  { id: 'n5', title: 'Coffee chat', minutes: 5 },
  { id: 'n6', title: 'Retro', minutes: 25 },
];

/** One sample instant for every row (late in the UTC day, so Local vs UTC can show a different date). */
const SAMPLE_ISO = '2026-03-07T23:30:00.000Z';

export type PreviewItem = { id: string; title: string; iso: string };

export const PREVIEW_ITEMS: readonly PreviewItem[] = Array.from({ length: 15 }, (_, i) => ({
  id: `p${i + 1}`,
  title: `Release note ${i + 1}`,
  iso: SAMPLE_ISO,
}));
