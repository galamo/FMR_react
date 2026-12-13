/**
 * Contracts for the endpoints added for Labs 12–20 (api/domain/syllabus.ts, api/domain/catalog.tsx).
 * Shared by the Express server and the React clients.
 */

// Lab 12 · GET /api/users, GET /api/posts (800 ms)
export interface DemoUser {
  id: number;
  name: string;
}
export interface DemoPost {
  id: number;
  title: string;
}

// Lab 14 · GET /api/notes?query=all|empty|broken|slow
export type NoteQuery = 'all' | 'empty' | 'broken' | 'slow';
export const NOTE_QUERIES: readonly NoteQuery[] = ['all', 'empty', 'broken', 'slow'];
export interface Note {
  id: string;
  title: string;
}

// Lab 15 · POST /api/title, POST /api/likes, GET /api/user
export interface SavedTitle {
  title: string;
}
export interface Like {
  id: string;
  text: string;
}
export interface ProfileUser {
  name: string;
}

// Lab 17 · /api/catalog/*
export interface CatalogProduct {
  id: string;
  name: string;
}
/** What the "server component" endpoint returns: HTML that was rendered on the server. */
export interface ServerRenderedPage {
  html: string;
  renderedAt: string;
  productCount: number;
}

// Lab 18 · GET /api/vitals/users (2200 ms)
export interface VitalsUser {
  id: number;
  name: string;
  bio: string;
}

// Lab 20 · GET /api/details (700 ms)
export interface DetailsText {
  text: string;
}
