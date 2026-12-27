'use server';

import { insertNote } from './ordersDb';

export interface AddNoteState {
  error?: string;
}

/** The browser can call this with anything, like a public HTTP endpoint. Always check the input. */
export async function addNote(_previous: AddNoteState, form: FormData): Promise<AddNoteState> {
  const text = form.get('text');
  if (typeof text !== 'string' || text.trim() === '') return { error: 'Write a note first' };
  if (text.length > 200) return { error: 'Keep it under 200 characters' };

  await insertNote('ORD-2041', text.trim());
  return {};
}
