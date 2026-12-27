/**
 * Lab API endpoints (api/routes.ts):
 *   POST /api/title  { title }  600 ms   "fail" → 500 "Save failed"
 *   POST /api/likes  { text }   800 ms   "nope" → 422 "rejected"
 *   GET  /api/user              500 ms   { name: "Ada" }
 */
import { getJson, postJson } from '@shared/api';
import type { Like, ProfileUser, SavedTitle } from '@shared/contracts/syllabus';

export type { Like, ProfileUser } from '@shared/contracts/syllabus';

export function saveTitleOnServer(title: string): Promise<SavedTitle> {
  return postJson('/api/title', { title }) as Promise<SavedTitle>;
}

export function addLike(text: string): Promise<Like> {

  return postJson('/api/likes', { text }) as Promise<Like>;
}

export async function addLikeAsync(text: string) {
  await new Promise((resolve,reject) => setTimeout(reject, 2000));
}

export function fetchUser(): Promise<ProfileUser> {
  // Never reject: a rejected promise passed to use() would need an error boundary.
  return (getJson('/api/user') as Promise<ProfileUser>).catch(() => ({ name: '(start the API: npm run api)' }));
}

/** ✅ Created ONCE, at module load. Every render (and every remount) gets the same promise. */
export const userPromise = fetchUser();
